import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { extractInterfaceExtends, extractInterfaceMembers, splitDocNames } from "./lib/api-docs";
import { walkFiles } from "./lib/files";

/**
 * Component docs parity (report mode by default).
 *
 * TypeScript 7 has no JS compiler API, so this intentionally checks names only:
 * every local interface member should appear in the matching doc.ts props, and
 * every documented prop should exist on the component. External HTML props and
 * polymorphic `Omit<...>` wrappers are ignored.
 */

const ROOT = resolve(import.meta.dirname, "..");
const CORE_SRC = resolve(ROOT, "packages/core/src");
const DOCS_DIR = resolve(ROOT, "apps/docs/content/components");
const STRICT = process.argv.includes("--strict");

const IGNORED_MEMBERS = new Set(["className", "ref", "style", "children"]);
const IGNORED_DOC_EXTRAS = new Set([
  "children",
  "...native props",
  "href",
  "disabled",
  "type",
  "checked",
  "defaultChecked",
  "autoFocus",
  "open",
  "action",
  "aria-label",
]);
const IGNORED_EXTENDS = new Set([
  "ComponentProps",
  "ComponentPropsWithRef",
  "ComponentPropsWithoutRef",
  "HTMLAttributes",
  "ButtonHTMLAttributes",
  "InputHTMLAttributes",
  "TextareaHTMLAttributes",
  "SelectHTMLAttributes",
  "DialogHTMLAttributes",
  "SVGProps",
]);

interface InterfaceEntry {
  file: string;
  source: string;
}

const interfaces = new Map<string, InterfaceEntry>();

for (const file of walkFiles(CORE_SRC, { extensions: [".ts", ".tsx"], skipDirs: ["__tests__"] })) {
  const source = readFileSync(file, "utf-8");
  for (const match of source.matchAll(/(?:export\s+)?interface\s+([A-Za-z_$][\w$]*)/g)) {
    const name = match[1];
    if (!name) continue;
    if (!interfaces.has(name)) interfaces.set(name, { file, source });
  }
}

function collectMembers(interfaceName: string, seen = new Set<string>()): Set<string> {
  const members = new Set<string>();
  if (seen.has(interfaceName)) return members;
  seen.add(interfaceName);

  const entry = interfaces.get(interfaceName);
  if (!entry) return members;

  const own = extractInterfaceMembers(entry.source, interfaceName) ?? [];
  for (const member of own) {
    if (!IGNORED_MEMBERS.has(member)) members.add(member);
  }

  for (const parent of extractInterfaceExtends(entry.source, interfaceName)) {
    if (IGNORED_EXTENDS.has(parent)) continue;
    if (parent.includes("<") || parent.includes("=") || parent.includes(":")) continue;
    for (const member of collectMembers(parent, seen)) members.add(member);
  }

  return members;
}

function collectOwnMembers(interfaceName: string): Set<string> {
  const entry = interfaces.get(interfaceName);
  if (!entry) return new Set();
  return new Set(
    (extractInterfaceMembers(entry.source, interfaceName) ?? []).filter(
      (member) => !IGNORED_MEMBERS.has(member),
    ),
  );
}

interface DocProp {
  name: string;
  component?: string | undefined;
}

interface DocModule {
  doc: { slug: string; props: DocProp[] };
}

const missingByComponent: Array<{ slug: string; component: string; prop: string }> = [];
const extraByComponent: Array<{ slug: string; component: string; prop: string }> = [];
let checkedComponents = 0;

for (const file of walkFiles(DOCS_DIR, { extensions: [".ts"] })) {
  if (basename(file) !== "doc.ts") continue;
  const module = (await import(file)) as DocModule;
  const { doc } = module;
  const byComponent = new Map<string, DocProp[]>();

  for (const prop of doc.props) {
    if (!prop.component) continue;
    const group = byComponent.get(prop.component) ?? [];
    group.push(prop);
    byComponent.set(prop.component, group);
  }

  for (const [component, props] of byComponent) {
    const interfaceName = `${component}Props`;
    if (!interfaces.has(interfaceName)) continue;
    checkedComponents += 1;

    const ownMembers = collectOwnMembers(interfaceName);
    const sourceMembers = collectMembers(interfaceName);
    const documented = new Set<string>();
    for (const prop of props) {
      for (const name of splitDocNames(prop.name)) documented.add(name);
    }

    for (const member of ownMembers) {
      if (!documented.has(member)) {
        missingByComponent.push({ slug: doc.slug, component, prop: member });
      }
    }
    for (const name of documented) {
      if (
        !sourceMembers.has(name) &&
        !IGNORED_DOC_EXTRAS.has(name) &&
        !name.startsWith("…") &&
        !name.includes("native props")
      ) {
        extraByComponent.push({ slug: doc.slug, component, prop: name });
      }
    }
  }
}

const lines: string[] = [];
if (missingByComponent.length > 0) {
  lines.push(`Missing from docs (${missingByComponent.length}):`);
  for (const entry of missingByComponent) {
    lines.push(`  • ${entry.slug} → ${entry.component}.${entry.prop}`);
  }
}
if (extraByComponent.length > 0) {
  lines.push(`Documented but not in source (${extraByComponent.length}):`);
  for (const entry of extraByComponent) {
    lines.push(`  • ${entry.slug} → ${entry.component}.${entry.prop}`);
  }
}

console.log(
  `check:component-docs — ${checkedComponents} component contracts, ${missingByComponent.length} missing, ${extraByComponent.length} extra`,
);
if (lines.length > 0) console.log(`\n${lines.join("\n")}`);

if (STRICT && (missingByComponent.length > 0 || extraByComponent.length > 0)) {
  process.exit(1);
}

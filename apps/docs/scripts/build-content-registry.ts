import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { ControlDefinition } from "../components/playground/types";
import { getCliEject } from "../content/cli";
import { HOOK_GROUPS, NAV_GROUPS } from "../content/nav";
import type { DocItem, RegistryEntry } from "../content/types";

const COMPONENTS_DIR = resolve(import.meta.dirname, "../content/components");
const HOOKS_DIR = resolve(import.meta.dirname, "../content/hooks");
const CATALOG_FILE = resolve(import.meta.dirname, "../content/catalog.ts");
const GENERATED_MAPS_FILE = resolve(
  import.meta.dirname,
  "../components/playground/generated-playgrounds.ts",
);
const REGISTRY_FILE = resolve(import.meta.dirname, "../content/registry.ts");

// ---------------------------------------------------------------------------
// Content collection: each slug is a colocated directory under
// `content/<kind>/<slug>/` holding a hand-authored `doc.ts` (DocItem data) and
// a `playground.tsx` (interactive module). This script is the single place that
// aggregates them: it validates everything in memory first and only then
// regenerates `content/catalog.ts`, `content/registry.ts`, and
// `components/generated-playgrounds.ts` — a failed run never leaves partially
// regenerated files behind.
// ---------------------------------------------------------------------------

function listSlugs(dir: string, label: string): string[] {
  const slugs: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    for (const file of ["doc.ts", "playground.tsx"]) {
      if (!existsSync(join(dir, entry.name, file))) {
        console.error(`❌ content/${label}/${entry.name}/ is missing ${file}`);
        process.exit(1);
      }
    }
    slugs.push(entry.name);
  }
  return slugs.toSorted();
}

async function loadDoc(kind: "components" | "hooks", slug: string): Promise<DocItem> {
  const module = (await import(`../content/${kind}/${slug}/doc.ts`)) as { doc: DocItem };
  return module.doc;
}

const componentSlugs = listSlugs(COMPONENTS_DIR, "components");
const hookSlugs = listSlugs(HOOKS_DIR, "hooks");

// Load every doc module into memory and validate `slug` against the directory
// name — a mismatch would otherwise produce an unreachable registry entry
// (dead sidebar/search link) with no error at build time.
const validationErrors: string[] = [];
const componentsDocs = new Map<string, DocItem>();
const hooksDocs = new Map<string, DocItem>();

for (const [kind, slugs, docs] of [
  ["components", componentSlugs, componentsDocs],
  ["hooks", hookSlugs, hooksDocs],
] as const) {
  for (const slug of slugs) {
    try {
      const doc = await loadDoc(kind, slug);
      if (doc.slug !== slug) {
        validationErrors.push(
          `content/${kind}/${slug}/doc.ts declares slug "${doc.slug}" — it must match the directory name "${slug}"`,
        );
        continue;
      }
      docs.set(slug, doc);
    } catch (error) {
      validationErrors.push(
        `content/${kind}/${slug}/doc.ts failed to load: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Nav sync validation (NAV_GROUPS is the single source of taxonomy).
// ---------------------------------------------------------------------------

const groupBySlug = new Map<string, string>();
for (const group of NAV_GROUPS) {
  for (const slug of group.slugs) {
    if (!componentsDocs.has(slug)) {
      validationErrors.push(`nav group "${group.id}" references unknown component slug "${slug}"`);
      continue;
    }
    const previous = groupBySlug.get(slug);
    if (previous) {
      validationErrors.push(`slug "${slug}" appears in nav groups "${previous}" and "${group.id}"`);
    } else {
      groupBySlug.set(slug, group.id);
    }
  }
}
for (const slug of componentsDocs.keys()) {
  if (!groupBySlug.has(slug)) {
    validationErrors.push(
      `component "${slug}" is missing from NAV_GROUPS (invisible in the sidebar)`,
    );
  }
}

// Hook taxonomy: the hook catalog and its generated registry must stay total.
const hookGroupBySlug = new Map<string, string>();
for (const group of HOOK_GROUPS) {
  for (const slug of group.slugs) {
    if (!hooksDocs.has(slug)) {
      validationErrors.push(`hook group "${group.id}" references unknown hook slug "${slug}"`);
      continue;
    }
    const previous = hookGroupBySlug.get(slug);
    if (previous) {
      validationErrors.push(
        `hook "${slug}" appears in hook groups "${previous}" and "${group.id}"`,
      );
    } else {
      hookGroupBySlug.set(slug, group.id);
    }
  }
}
for (const slug of hooksDocs.keys()) {
  if (!hookGroupBySlug.has(slug)) {
    validationErrors.push(
      `hook "${slug}" is missing from HOOK_GROUPS (invisible in the hook catalog)`,
    );
  }
}

// ---------------------------------------------------------------------------
// Playground drift validation: every control exposed by a playground module is
// cross-checked against the documented prop table in `doc.ts`. Options must be
// a subset of the documented literal union and defaults must match the
// documented `defaultValue` — editing one side without the other fails the
// build instead of silently drifting.
// ---------------------------------------------------------------------------

/** Returns the quoted-literal members of a doc prop type (e.g. 'a' | 'b'), or null when the type is not a literal union. */
function parseLiteralUnion(type: string): string[] | null {
  const members = type.split("|").map((member) => member.trim());
  if (members.length < 2) return null;
  if (!members.every((member) => /^(['"]).*\1$/.test(member))) return null;
  return members.map((member) => member.slice(1, -1));
}

/** Unwraps a documented defaultValue (strips quotes, ignores undefined). */
function parseDocDefault(defaultValue: string | undefined): string | null {
  if (defaultValue === undefined) return null;
  const value = defaultValue.trim();
  if (value === "" || value === "undefined") return null;
  if (
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2) ||
    (value.startsWith('"') && value.endsWith('"') && value.length >= 2)
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function matchesDocDefault(docDefault: string, controlDefault: string | number | boolean): boolean {
  if (typeof controlDefault === "boolean") return docDefault === String(controlDefault);
  if (typeof controlDefault === "number") {
    const parsed = Number(docDefault);
    if (!Number.isNaN(parsed)) return parsed === controlDefault;
  }
  return docDefault === String(controlDefault);
}

interface PlaygroundModule {
  Playground?: { controls?: Readonly<Record<string, ControlDefinition>> };
}

function normalizeDocPropNames(name: string): string[] {
  return name
    .split(" / ")
    .map((part) => part.replace(/^options\./, "").trim())
    .filter(Boolean);
}

async function validatePlayground(
  kind: "components" | "hooks",
  slug: string,
  doc: DocItem,
): Promise<void> {
  try {
    const mod = (await import(`../content/${kind}/${slug}/playground.tsx`)) as PlaygroundModule;
    const controls = mod.Playground?.controls;
    // Composite playgrounds (e.g. form) without declarative controls are exempt.
    if (controls === undefined) return;

    // Index both the exact documented name (`options.timeout`) and its bare
    // property key (`timeout`) so controls are validated regardless of whether
    // the doc table uses an `options.` prefix.
    const propByName = new Map<string, DocItem["props"][number]>();
    for (const prop of doc.props) {
      for (const name of normalizeDocPropNames(prop.name)) {
        propByName.set(name, prop);
      }
    }

    for (const [name, control] of Object.entries(controls)) {
      const prop = propByName.get(name);
      if (prop === undefined) continue; // playground-only helper controls (e.g. interactive) are allowed

      const isDemoControl = control.demo === true;
      // Color pickers and numeric knobs (preview sizes, timeouts) are demo-domain:
      // their initial values showcase the component rather than mirror the API default.
      const isDemoDomain =
        ("kind" in control && control.kind === "color") || typeof control.default === "number";

      if (
        !isDemoControl &&
        !isDemoDomain &&
        "options" in control &&
        control.options !== undefined
      ) {
        const union = parseLiteralUnion(prop.type);
        if (union !== null) {
          const options: readonly string[] = control.options;
          const unknown = options.filter((option) => !union.includes(option));
          if (unknown.length > 0) {
            validationErrors.push(
              `content/${kind}/${slug}/playground.tsx control "${name}": options [${unknown.join(", ")}] are not part of the documented type "${prop.type}"`,
            );
          }
        }
      }

      const docDefault = parseDocDefault(prop.defaultValue);
      if (
        !isDemoControl &&
        !isDemoDomain &&
        !prop.name.includes(" / ") &&
        docDefault !== null &&
        control.default !== undefined &&
        !matchesDocDefault(docDefault, control.default)
      ) {
        validationErrors.push(
          `content/${kind}/${slug}/playground.tsx control "${name}": default ${JSON.stringify(control.default)} does not match documented defaultValue "${prop.defaultValue}" (mark the control with demo: true if this is an intentional showcase value)`,
        );
      }
    }
  } catch (error) {
    validationErrors.push(
      `content/${kind}/${slug}/playground.tsx failed to load: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

// Playground imports resolve the whole @punctul dependency graph, so only run
// them when the doc modules themselves loaded cleanly.
if (validationErrors.length === 0) {
  const kinds: Array<["components" | "hooks", string[], Map<string, DocItem>]> = [
    ["components", componentSlugs, componentsDocs],
    ["hooks", hookSlugs, hooksDocs],
  ];
  await Promise.all(
    kinds.flatMap(([kind, slugs, docs]) =>
      slugs.map((slug) => {
        const doc = docs.get(slug);
        return doc === undefined ? Promise.resolve() : validatePlayground(kind, slug, doc);
      }),
    ),
  );
}

if (validationErrors.length > 0) {
  console.error("\n❌ Docs content validation failed:");
  for (const error of validationErrors) console.error(`   - ${error}`);
  console.error("\nFix apps/docs/content before regenerating.\n");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Registry generation (derived fields)
// ---------------------------------------------------------------------------

function toEntry(doc: DocItem): RegistryEntry {
  return {
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    cliEject: getCliEject(doc.slug),
    rsc: doc.rsc,
  };
}

function serializeEntries(entries: RegistryEntry[]): string {
  if (entries.length === 0) return "[]";
  const items = entries.map((entry) =>
    [
      "  {",
      `    slug: ${JSON.stringify(entry.slug)},`,
      `    title: ${JSON.stringify(entry.title)},`,
      `    description: ${JSON.stringify(entry.description)},`,
      `    cliEject: ${JSON.stringify(entry.cliEject)},`,
      `    rsc: ${entry.rsc},`,
      "  }",
    ].join("\n"),
  );
  return `[\n${items.join(",\n")},\n]`;
}

const components = [...componentsDocs.values()].map((doc) => toEntry(doc));
const hooks = [...hooksDocs.values()]
  .map((doc) => toEntry(doc))
  .toSorted((a, b) => a.slug.localeCompare(b.slug));

// ---------------------------------------------------------------------------
// Emit: catalog (typed doc maps + slug unions), generated playground maps, and
// the slim registry. Nothing is written until every validation above passed.
// ---------------------------------------------------------------------------

function slugUnionType(typeName: string, slugs: string[]): string {
  return `export type ${typeName} =\n  | ${slugs.map((slug) => JSON.stringify(slug)).join("\n  | ")};`;
}

function generateCatalogSource(): string {
  const imports: string[] = [];
  const maps: string[] = [];

  const kinds: Array<{ kind: string; slugs: string[]; mapName: string; typeName: string }> = [
    {
      kind: "components",
      slugs: componentSlugs,
      mapName: "COMPONENTS_DOCS",
      typeName: "ComponentSlug",
    },
    { kind: "hooks", slugs: hookSlugs, mapName: "HOOKS_DOCS", typeName: "HookSlug" },
  ];

  const unions = kinds.map(({ typeName, slugs }) => slugUnionType(typeName, slugs));

  for (const { kind, slugs, mapName, typeName } of kinds) {
    const entries = slugs.map((slug) => {
      const alias = `${slug.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())}Doc`;
      imports.push(`import { doc as ${alias} } from "./${kind}/${slug}/doc";`);
      return `  ${JSON.stringify(slug)}: ${alias},`;
    });
    maps.push(
      `export const ${mapName}: Record<${typeName}, DocItem> = {\n${entries.join("\n")}\n};`,
    );
  }

  return `// AUTO-GENERATED FILE — DO NOT EDIT.
// Generated by apps/docs/scripts/build-content-registry.ts from content/<kind>/<slug>/doc.ts.

import type { DocItem } from "./types";

${unions.join("\n\n")}

${imports.join("\n")}

${maps.join("\n\n")}
`;
}

function generatePlaygroundMapsSource(): string {
  const map = (kind: "components" | "hooks", typeName: string, mapName: string, slugs: string[]) =>
    `const ${mapName}: Record<${typeName}, () => Promise<ComponentType>> = {
${slugs
  .map(
    (slug) =>
      `  ${JSON.stringify(slug)}: () => import("../../content/${kind}/${slug}/playground").then((m) => m.Playground),`,
  )
  .join("\n")}
};`;

  return `// AUTO-GENERATED FILE — DO NOT EDIT.
// Generated by apps/docs/scripts/build-content-registry.ts from content/components/* and content/hooks/*.

import type { ComponentType } from "react";
import type { ComponentSlug, HookSlug } from "../../content/catalog";

${map("components", "ComponentSlug", "COMPONENT_PLAYGROUNDS", componentSlugs)}

${map("hooks", "HookSlug", "HOOK_PLAYGROUNDS", hookSlugs)}

/** Server-side loader for a content playground component. Returns undefined only if the generated maps are stale. */
export async function loadPlayground(
  kind: "component" | "hook",
  slug: string,
): Promise<ComponentType | undefined> {
  const loader =
    kind === "component"
      ? COMPONENT_PLAYGROUNDS[slug as ComponentSlug]
      : HOOK_PLAYGROUNDS[slug as HookSlug];
  return loader ? await loader() : undefined;
}
`;
}

function generateRegistrySource(): string {
  return `// AUTO-GENERATED FILE — DO NOT EDIT.
// Generated by apps/docs/scripts/build-content-registry.ts from content/<kind>/<slug>/doc.ts.
// cliEject is derived via content/cli.ts. Taxonomy (sidebar/search grouping)
// lives in content/nav.ts. Keeping this slim lets client components
// (Sidebar, SearchCommand) navigate without pulling the full documentation
// registry (props, example code) into the browser bundle.

import type { RegistryEntry } from "./types";

export type { RegistryEntry } from "./types";

export const COMPONENT_REGISTRY: RegistryEntry[] = ${serializeEntries(components)};

export const HOOK_REGISTRY: RegistryEntry[] = ${serializeEntries(hooks)};
`;
}

writeFileSync(CATALOG_FILE, generateCatalogSource());
writeFileSync(GENERATED_MAPS_FILE, generatePlaygroundMapsSource());
writeFileSync(REGISTRY_FILE, generateRegistrySource());

// `check --write` (not just `format`) so generated output is also lint-clean:
// it applies the organize-imports assist alongside formatting.
// Use `bun x` via process.execPath — some build images (e.g. Vercel) ship `bun`
// without a `bunx` executable on PATH.
const formatted = Bun.spawnSync(
  [
    process.execPath,
    "x",
    "biome",
    "check",
    "--write",
    "--unsafe",
    CATALOG_FILE,
    GENERATED_MAPS_FILE,
    REGISTRY_FILE,
  ],
  { cwd: import.meta.dirname },
);
if (formatted.exitCode !== 0) {
  console.error("❌ biome check --write failed for generated registry files");
  const stderr = formatted.stderr.toString().trim();
  if (stderr) console.error(stderr);
  process.exit(1);
}

console.log(
  `✅ Generated content/catalog.ts + content/registry.ts (${components.length} components, ${hooks.length} hooks) and components/playground/generated-playgrounds.ts`,
);

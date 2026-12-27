import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import {
  extractInterfaceExtends,
  extractInterfaceMembers,
  extractTypeAliasInfo,
  splitDocNames,
  splitTopLevelParams,
} from "./lib/api-docs";
import { walkFiles } from "./lib/files";

/**
 * Component docs parity (report mode by default).
 *
 * TypeScript 7 has no JS compiler API, so this intentionally checks names only:
 * every local interface member should appear in the matching doc.ts props, and
 * every documented prop should exist on the component. External HTML props and
 * polymorphic `Omit<...>` wrappers are ignored.
 *
 * Documented groups are resolved through `${Group}Props`, the exported
 * component/function signature (including `const` aliases and property helpers),
 * or an explicit type alias. Unresolved groups fail in `--strict` mode.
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

const TYPE_ALIASES: Record<string, string> = {
  Utilities: "@symbols",
  "PaginationContent | PaginationRoot": "PaginationContentProps | PaginationProps",
  "LineChart | AreaChart | BarChart": "LineChartProps | AreaChartProps | BarChartProps",
};

interface TypeEntry {
  file: string;
  source: string;
  kind: "interface" | "type";
}

const interfaces = new Map<string, TypeEntry>();
const exportedSymbols = new Set<string>();

interface ExportEntry {
  file: string;
  source: string;
  kind: "function" | "const" | "alias" | "class-instance";
  index: number;
  aliasName?: string | undefined;
  className?: string | undefined;
}

const exportEntries = new Map<string, ExportEntry>();
const classSources = new Map<string, { file: string; source: string }>();
const coreSources: Array<{ file: string; source: string }> = [];

for (const file of walkFiles(CORE_SRC, { extensions: [".ts", ".tsx"], skipDirs: ["__tests__"] })) {
  const source = readFileSync(file, "utf-8");
  coreSources.push({ file, source });

  for (const match of source.matchAll(
    /(?:^|\n)\s*export\s+(?:declare\s+)?(?:async\s+)?(?:function|const|let|var|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    if (match[1]) exportedSymbols.add(match[1]);
  }

  for (const match of source.matchAll(/(?:export\s+)?interface\s+([A-Za-z_$][\w$]*)/g)) {
    const name = match[1];
    if (!name) continue;
    if (!interfaces.has(name)) interfaces.set(name, { file, source, kind: "interface" });
  }
  for (const match of source.matchAll(
    /(?:^|\n)\s*(?:export\s+)?type\s+([A-Za-z_$][\w$]*)(?:\s*<[^>]*>)?\s*=/g,
  )) {
    const name = match[1];
    if (!name) continue;
    if (!interfaces.has(name)) interfaces.set(name, { file, source, kind: "type" });
  }

  for (const match of source.matchAll(/\bexport\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g)) {
    const name = match[1];
    if (!name || exportEntries.has(name)) continue;
    exportEntries.set(name, {
      file,
      source,
      kind: "function",
      index: (match.index ?? 0) + match[0].length,
    });
  }

  for (const match of source.matchAll(/\bexport\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*/g)) {
    const name = match[1];
    if (!name || exportEntries.has(name)) continue;
    const after = source.slice((match.index ?? 0) + match[0].length);
    const instance = /^new\s+([A-Za-z_$][\w$]*)\s*\(/.exec(after);
    if (instance?.[1]) {
      exportEntries.set(name, {
        file,
        source,
        kind: "class-instance",
        index: match.index ?? 0,
        className: instance[1],
      });
      continue;
    }
    const alias = /^([A-Za-z_$][\w$]*)\s*;/.exec(after);
    if (alias?.[1]) {
      exportEntries.set(name, {
        file,
        source,
        kind: "alias",
        index: match.index ?? 0,
        aliasName: alias[1],
      });
      continue;
    }
    exportEntries.set(name, { file, source, kind: "const", index: match.index ?? 0 });
  }

  for (const match of source.matchAll(/\bclass\s+([A-Za-z_$][\w$]*)[^{]*\{/g)) {
    const name = match[1];
    if (name && !classSources.has(name)) classSources.set(name, { file, source });
  }
}

function collectMembers(typeName: string, seen = new Set<string>()): Set<string> {
  const members = new Set<string>();
  if (seen.has(typeName)) return members;
  seen.add(typeName);

  const entry = interfaces.get(typeName);
  if (!entry) return members;

  if (entry.kind === "type") {
    const info = extractTypeAliasInfo(entry.source, typeName);
    if (!info) return members;
    const omitted = new Set(info.omitted);
    for (const ref of info.refs) {
      if (IGNORED_EXTENDS.has(ref)) continue;
      for (const member of collectMembers(ref, seen)) {
        if (!omitted.has(member)) members.add(member);
      }
    }
    for (const member of info.members) {
      if (!IGNORED_MEMBERS.has(member) && !omitted.has(member)) members.add(member);
    }
    return members;
  }

  const own = extractInterfaceMembers(entry.source, typeName) ?? [];
  for (const member of own) {
    if (!IGNORED_MEMBERS.has(member)) members.add(member);
  }

  for (const parent of extractInterfaceExtends(entry.source, typeName)) {
    if (IGNORED_EXTENDS.has(parent)) continue;
    if (parent.includes("<") || parent.includes("=") || parent.includes(":")) continue;
    for (const member of collectMembers(parent, seen)) members.add(member);
  }

  return members;
}

function collectOwnMembers(typeName: string): Set<string> {
  const entry = interfaces.get(typeName);
  if (!entry) return new Set();
  if (entry.kind === "type") {
    const info = extractTypeAliasInfo(entry.source, typeName);
    if (!info) return new Set();
    const own = new Set<string>();
    const omitted = new Set(info.omitted);
    for (const ref of info.refs) {
      if (IGNORED_EXTENDS.has(ref)) continue;
      for (const member of collectOwnMembers(ref)) {
        if (!omitted.has(member)) own.add(member);
      }
    }
    for (const member of info.members) {
      if (!IGNORED_MEMBERS.has(member) && !omitted.has(member)) own.add(member);
    }
    return own;
  }
  return new Set(
    (extractInterfaceMembers(entry.source, typeName) ?? []).filter(
      (member) => !IGNORED_MEMBERS.has(member),
    ),
  );
}

function findOpenParen(source: string, index: number): number | null {
  while (index < source.length) {
    const char = source[index];
    if (char === "(") return index;
    if (char === "<") {
      let depth = 0;
      while (index < source.length) {
        if (source[index] === "<") depth += 1;
        else if (source[index] === ">") {
          depth -= 1;
          if (depth === 0) {
            index += 1;
            break;
          }
        }
        index += 1;
      }
      continue;
    }
    if (char === "{" || char === ";") return null;
    index += 1;
  }
  return null;
}

function extractParams(
  source: string,
  openParen: number,
): { text: string; closeIndex: number } | null {
  let depth = 1;
  for (let index = openParen + 1; index < source.length; index++) {
    const char = source[index];
    if (char === "(") depth += 1;
    else if (char === ")") {
      depth -= 1;
      if (depth === 0) return { text: source.slice(openParen + 1, index), closeIndex: index };
    }
  }
  return null;
}

function returnAnnotationTypes(source: string, closeIndex: number): string[] {
  let index = closeIndex + 1;
  while (index < source.length && /\s/.test(source[index] ?? "")) index += 1;
  if (source[index] !== ":") return [];
  index += 1;
  let angles = 0;
  let parens = 0;
  let brackets = 0;
  const start = index;
  for (; index < source.length; index++) {
    const char = source[index];
    if (char === "<") angles += 1;
    else if (char === ">") angles -= 1;
    else if (char === "(") parens += 1;
    else if (char === ")") parens -= 1;
    else if (char === "[") brackets += 1;
    else if (char === "]") brackets -= 1;
    else if (char === "{" && angles === 0 && parens === 0 && brackets === 0) break;
    else if (char === "=" && source[index + 1] === ">") break;
  }
  return annotationLocalTypes(source.slice(start, index));
}

function annotationLocalTypes(annotation: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  for (const match of annotation.matchAll(/\b([A-Za-z_$][\w$]*)\b/g)) {
    const name = match[1];
    if (!name || seen.has(name) || !interfaces.has(name)) continue;
    seen.add(name);
    names.push(name);
  }
  return names;
}

function annotationText(source: string): string {
  let braces = 0;
  let parens = 0;
  let brackets = 0;
  let angles = 0;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (char === "{") braces += 1;
    else if (char === "}") braces -= 1;
    else if (char === "(") parens += 1;
    else if (char === ")") parens -= 1;
    else if (char === "[") brackets += 1;
    else if (char === "]") brackets -= 1;
    else if (char === "<") angles += 1;
    else if (char === ">" && source[index - 1] !== "=") angles -= 1;
    else if (char === "=" && braces === 0 && parens === 0 && brackets === 0 && angles === 0) {
      return source.slice(0, index).trim();
    }
  }
  return source.trim();
}

function membersFromParams(paramsText: string): {
  members: Set<string>;
  typeNames: string[];
} {
  const members = new Set<string>();
  const typeNames: string[] = [];
  const trimmed = paramsText.trim();
  if (trimmed.startsWith("{")) {
    let depth = 0;
    let closeIndex = -1;
    for (let index = 0; index < trimmed.length; index++) {
      const char = trimmed[index];
      if (char === "{") depth += 1;
      else if (char === "}") {
        depth -= 1;
        if (depth === 0) {
          closeIndex = index;
          break;
        }
      }
    }
    const after = closeIndex === -1 ? "" : trimmed.slice(closeIndex + 1).trim();
    if (after.startsWith(":")) {
      const annotation = annotationText(after.slice(1));
      for (const typeName of annotationLocalTypes(annotation)) {
        typeNames.push(typeName);
        for (const member of collectMembers(typeName)) members.add(member);
      }
    }
    return { members, typeNames };
  }

  for (const part of splitTopLevelParams(trimmed)) {
    const name = /^(?:\.\.\.)?([A-Za-z_$][\w$]*)/.exec(part)?.[1];
    if (name) members.add(name);
    const colon = part.indexOf(":");
    if (colon !== -1) {
      const annotation = annotationText(part.slice(colon + 1));
      for (const typeName of annotationLocalTypes(annotation)) {
        for (const member of collectMembers(typeName)) members.add(member);
      }
    }
  }
  return { members, typeNames };
}

function extractClassMembers(className: string): Set<string> | null {
  const entry = classSources.get(className);
  if (!entry) return null;
  const match = new RegExp(`\\bclass\\s+${className}[^{]*\\{`).exec(entry.source);
  if (!match) return null;
  const start = (match.index ?? 0) + match[0].length;
  let depth = 1;
  let end = start;
  for (; end < entry.source.length; end++) {
    const char = entry.source[end];
    if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  const body = entry.source.slice(start, end);
  const members = new Set<string>();
  let braces = 0;
  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    if (braces === 0 && trimmed && !trimmed.startsWith("//") && !trimmed.startsWith("*")) {
      const member =
        /^(?:(?:public|private|protected|static|readonly|override)\s+)*(?:async\s+)?([A-Za-z_$][\w$]*)\s*(?:[?!]?\s*[:=(])/.exec(
          trimmed,
        )?.[1];
      if (member) members.add(member);
    }
    for (const char of line) {
      if (char === "{") braces += 1;
      else if (char === "}") braces -= 1;
    }
  }
  return members;
}

interface ResolvedGroup {
  resolved: boolean;
  kind: "props" | "symbols";
  members: Set<string>;
  typeNames: string[];
  enforceMissing: boolean;
}

function resolveToken(label: string, enforceMissing: boolean): ResolvedGroup {
  const base = label.trim().replace(/\(\)$/, "");
  if (base.includes(".")) {
    for (const { source } of coreSources) {
      const match = new RegExp(`\\b${base.replace(/\./g, "\\.")}\\s*=\\s*(?:async\\s*)?`).exec(
        source,
      );
      if (!match) continue;
      const openParen = findOpenParen(source, (match.index ?? 0) + match[0].length);
      const params = openParen === null ? null : extractParams(source, openParen);
      if (params !== null) {
        const { members } = membersFromParams(params.text);
        for (const typeName of returnAnnotationTypes(source, params.closeIndex)) {
          for (const member of collectMembers(typeName)) members.add(member);
        }
        return { resolved: true, kind: "props", members, typeNames: [], enforceMissing: false };
      }
    }
    return { resolved: false, kind: "props", members: new Set(), typeNames: [], enforceMissing };
  }

  const baseType = base.replace(/<.*>$/, "");
  const propsName = `${baseType}Props`;
  if (interfaces.has(propsName)) {
    return {
      resolved: true,
      kind: "props",
      members: collectMembers(propsName),
      typeNames: [propsName],
      enforceMissing,
    };
  }
  if (interfaces.has(baseType)) {
    return {
      resolved: true,
      kind: "props",
      members: collectMembers(baseType),
      typeNames: [baseType],
      enforceMissing,
    };
  }

  const entry = exportEntries.get(base);
  if (entry) {
    if (entry.kind === "function") {
      const openParen = findOpenParen(entry.source, entry.index);
      const params = openParen === null ? null : extractParams(entry.source, openParen);
      if (params !== null) {
        const { members, typeNames } = membersFromParams(params.text);
        if (!enforceMissing) {
          for (const typeName of returnAnnotationTypes(entry.source, params.closeIndex)) {
            for (const member of collectMembers(typeName)) members.add(member);
          }
        }
        return {
          resolved: true,
          kind: "props",
          members,
          typeNames,
          enforceMissing: enforceMissing && typeNames.length > 0,
        };
      }
    }
    if (entry.kind === "alias" && entry.aliasName) {
      const resolved = resolveToken(entry.aliasName, enforceMissing);
      if (resolved.resolved) return resolved;
    }
    if (entry.kind === "class-instance" && entry.className) {
      const members = extractClassMembers(entry.className);
      if (members !== null) {
        return { resolved: true, kind: "props", members, typeNames: [], enforceMissing: false };
      }
    }
  }

  return { resolved: false, kind: "props", members: new Set(), typeNames: [], enforceMissing };
}

function resolveGroup(label: string): ResolvedGroup {
  const alias = TYPE_ALIASES[label];
  if (alias === "@symbols") {
    return {
      resolved: true,
      kind: "symbols",
      members: new Set(),
      typeNames: [],
      enforceMissing: false,
    };
  }
  const effective = alias ?? label;
  if (effective.includes("|")) {
    const tokens = effective.split("|").map((token) => token.trim());
    let intersection: Set<string> | null = null;
    let resolved = true;
    for (const token of tokens) {
      const result = resolveToken(token, false);
      if (!result.resolved) resolved = false;
      if (intersection === null) intersection = new Set(result.members);
      else {
        for (const member of intersection) {
          if (!result.members.has(member)) intersection.delete(member);
        }
      }
    }
    return {
      resolved,
      kind: "props",
      members: intersection ?? new Set(),
      typeNames: [],
      enforceMissing: false,
    };
  }
  const trimmed = effective.trim();
  const componentLike =
    /^[A-Z]/.test(trimmed) &&
    !trimmed.includes("<") &&
    !trimmed.includes(".") &&
    !trimmed.endsWith("()");
  return resolveToken(trimmed, componentLike);
}

interface DocProp {
  name: string;
  component?: string | undefined;
}

interface DocModule {
  doc: { slug: string; props: DocProp[] };
}

function documentedNames(props: readonly DocProp[]): Set<string> {
  const names = new Set<string>();
  for (const prop of props) {
    for (const part of splitDocNames(prop.name)) {
      for (const piece of part.split(",")) {
        const name = piece.trim();
        if (name !== "") names.add(name);
      }
    }
  }
  return names;
}

const missingByComponent: Array<{ slug: string; component: string; prop: string }> = [];
const extraByComponent: Array<{ slug: string; component: string; prop: string }> = [];
const unresolvedGroups: Array<{ slug: string; component: string }> = [];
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

  const resolvedByGroup = new Map<string, ResolvedGroup>();
  const documentedByType = new Map<string, Set<string>>();
  const labelByType = new Map<string, string>();

  for (const [componentLabel, props] of byComponent) {
    const resolved = resolveGroup(componentLabel);
    resolvedByGroup.set(componentLabel, resolved);
    if (!resolved.resolved) {
      unresolvedGroups.push({ slug: doc.slug, component: componentLabel });
      continue;
    }
    if (resolved.kind === "symbols") continue;
    const names = documentedNames(props);
    for (const typeName of resolved.typeNames) {
      let set = documentedByType.get(typeName);
      if (!set) {
        set = new Set();
        documentedByType.set(typeName, set);
      }
      for (const name of names) set.add(name);
      if (resolved.enforceMissing && !labelByType.has(typeName)) {
        labelByType.set(typeName, componentLabel);
      }
    }
  }

  for (const [componentLabel, props] of byComponent) {
    const resolved = resolvedByGroup.get(componentLabel);
    if (!resolved?.resolved) continue;

    const names = documentedNames(props);
    if (resolved.kind === "symbols") {
      checkedComponents += 1;
      for (const part of props.flatMap((prop) => splitDocNames(prop.name))) {
        const symbol = part.replace(/\(.*$/, "").trim();
        if (symbol && !exportedSymbols.has(symbol)) {
          extraByComponent.push({ slug: doc.slug, component: componentLabel, prop: symbol });
        }
      }
      continue;
    }

    checkedComponents += 1;
    if (resolved.enforceMissing) {
      for (const typeName of resolved.typeNames) {
        if (labelByType.get(typeName) !== componentLabel) continue;
        const ownMembers = collectOwnMembers(typeName);
        const documented = documentedByType.get(typeName) ?? new Set<string>();
        for (const member of ownMembers) {
          if (!documented.has(member)) {
            missingByComponent.push({ slug: doc.slug, component: componentLabel, prop: member });
          }
        }
      }
    }

    for (const name of names) {
      if (
        !resolved.members.has(name) &&
        !IGNORED_DOC_EXTRAS.has(name) &&
        !name.startsWith("…") &&
        !name.includes("native props")
      ) {
        extraByComponent.push({ slug: doc.slug, component: componentLabel, prop: name });
      }
    }
  }
}

const lines: string[] = [];
if (unresolvedGroups.length > 0) {
  lines.push(`Unresolved documented groups (${unresolvedGroups.length}):`);
  for (const entry of unresolvedGroups) {
    lines.push(`  • ${entry.slug} → ${entry.component} (no matching Props type or export)`);
  }
}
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
  `check:component-docs — ${checkedComponents} component contracts, ${unresolvedGroups.length} unresolved, ${missingByComponent.length} missing, ${extraByComponent.length} extra`,
);
if (lines.length > 0) console.log(`\n${lines.join("\n")}`);

if (
  STRICT &&
  (unresolvedGroups.length > 0 || missingByComponent.length > 0 || extraByComponent.length > 0)
) {
  process.exit(1);
}

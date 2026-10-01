import { listRegistryItems } from "../registry/registry";

/**
 * Maps every export of the ejectable hook items to the ejected hook file it
 * lives in, using the export map (symbol -> registry file name) that
 * build-registry.ts emits into the registry JSON for every hook item. This is
 * the single source of truth for symbol -> file mapping; no source parsing
 * happens at runtime.
 */
function buildHookExportMap(): Map<string, string> {
  const map = new Map<string, string>();
  const hooks = listRegistryItems().filter((item) => item.type === "hook" && item.exports);

  // Pass 1: each hook's own canonical entry file claims its exports first so a
  // sibling hook that bundles it as a helper never hijacks canonical imports.
  for (const item of hooks) {
    for (const [name, fileName] of Object.entries(item.exports!)) {
      const fileStem = fileName.replace(/\.tsx?$/, "");
      if (fileStem === item.name && !map.has(name)) {
        map.set(name, fileStem);
      }
    }
  }

  // Pass 2: helper module exports (e.g. use-form-constraint-validation).
  for (const item of hooks) {
    for (const [name, fileName] of Object.entries(item.exports!)) {
      if (!map.has(name)) {
        map.set(name, fileName.replace(/\.tsx?$/, ""));
      }
    }
  }
  return map;
}

const hookExportMap = buildHookExportMap();

const PRIMITIVES_IMPORT_RE =
  /import\s+(type\s+)?\{([^}]*)\}\s+from\s+["']@punctul\/primitives(?:\/[a-z0-9-]+)*["'];?/g;

export interface NormalizeAliases {
  /** Import alias for ejected hooks (e.g. "@/hooks/shinui"). */
  hooks: string;
  /** Import alias prefix for shared lib helpers (e.g. "@/lib"). */
  lib: string;
  /** Import alias for the cn/utils helper without extension (e.g. "@/lib/utils"). */
  utils?: string | undefined;
  /** Import alias prefix for ejected components (e.g. "@/components/shinui"). */
  components: string;
}

const DEFAULT_ALIASES: NormalizeAliases = {
  hooks: "@/hooks/shinui",
  lib: "@/lib",
  utils: "@/lib/utils",
  components: "@/components/shinui",
};

function rewritePrimitivesImports(content: string, aliases: NormalizeAliases): string {
  return content.replace(
    PRIMITIVES_IMPORT_RE,
    (match, typePrefix: string | undefined, rawNames: string) => {
      const specs = rawNames
        .split(",")
        .map((spec) => spec.trim())
        .filter(Boolean);
      if (specs.length === 0) return match;

      const grouped = new Map<string, string[]>();
      const unresolved: string[] = [];
      for (const spec of specs) {
        const importedName = (spec.split(/\s+as\s+/)[0]?.trim() ?? spec).replace(/^type\s+/, "");
        const targetFile = hookExportMap.get(importedName);
        if (!targetFile) {
          unresolved.push(spec);
          continue;
        }
        const group = grouped.get(targetFile) ?? [];
        group.push(spec);
        grouped.set(targetFile, group);
      }

      const lines = [...grouped.entries()].map(
        ([targetFile, group]) =>
          `import ${typePrefix ?? ""}{ ${group.join(", ")} } from "${aliases.hooks}/${targetFile}";`,
      );
      if (unresolved.length > 0) {
        throw new Error(
          `ShinUI normalize: no ejected module found for ${unresolved.join(", ")} — ` +
            "extend the registry (build-registry.ts) so these exports ship with an item.",
        );
      }
      return lines.join("\n");
    },
  );
}

/**
 * Rewrites ShinUI framework imports in ejected source so the ejected code is
 * self-contained: primitives resolve to ejected hook files, and shared/internal
 * helpers resolve to the local aliases configured in shinui.json.
 */
export function normalizeImports(
  content: string,
  aliases: NormalizeAliases = DEFAULT_ALIASES,
): string {
  const { lib, components } = aliases;
  const utilsAlias = aliases.utils ?? `${lib}/utils`;
  return (
    rewritePrimitivesImports(content, aliases)
      // Self-package client entries (e.g. "@punctul/core/codeblock/copy") resolve
      // to the ejected sibling subpath.
      .replace(
        /from\s+["']@punctul\/core\/([a-z0-9-]+(?:\/[a-z0-9-]+)?)["']/g,
        (_match, subpath: string) => `from "${components}/${subpath}"`,
      )
      .replace(/from\s+["']\.\.\/utils\/cn["']/g, `from "${utilsAlias}"`)
      .replace(/from\s+["']\.\.\/utils\/Slot["']/g, `from "${lib}/slot"`)
      .replace(/from\s+["']\.\.\/utils\/render["']/g, `from "${lib}/render"`)
      .replace(/from\s+["']\.\.\/utils\/renderTrigger["']/g, `from "${lib}/render-trigger"`)
      .replace(
        /from\s+["']\.\.\/utils\/renderButtonTrigger["']/g,
        `from "${lib}/render-button-trigger"`,
      )
      .replace(/from\s+["']\.\/Slot["']/g, 'from "./slot"')
      .replace(/from\s+["']\.\.\/utils\/Portal["']/g, `from "${lib}/portal"`)
      .replace(/from\s+["']\.\.\/utils\/portal-context["']/g, `from "${lib}/portal-context"`)
      .replace(/from\s+["']\.\.\/utils\/menu-core["']/g, `from "${lib}/menu-core"`)
      .replace(/from\s+["']\.\.\/utils\/use-delayed-close["']/g, `from "${lib}/use-delayed-close"`)
      .replace(/from\s+["']\.\.\/utils\/use-hover-surface["']/g, `from "${lib}/use-hover-surface"`)
      .replace(/from\s+["']@punctul\/shared\/style["']/g, `from "${utilsAlias}"`)
      .replace(/from\s+["']@punctul\/shared\/constants["']/g, `from "${lib}/constants"`)
      .replace(/from\s+["']@punctul\/shared\/dom["']/g, `from "${lib}/dom"`)
      .replace(/from\s+["']@punctul\/shared\/math["']/g, `from "${lib}/math"`)
      .replace(/from\s+["']@punctul\/shared\/date["']/g, `from "${lib}/date"`)
      .replace(/from\s+["']@punctul\/tokens["']/g, `from "${lib}/tokens"`)
  );
}

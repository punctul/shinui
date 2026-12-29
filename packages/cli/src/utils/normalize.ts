import { listRegistryItems } from "../registry/registry";
import { buildHookExportMap, CORE_UTIL_IMPORT_REWRITES } from "./core-utils-manifest";

const hookExportMap = buildHookExportMap(listRegistryItems(), true);

const PRIMITIVES_IMPORT_RE =
  /(import|export)\s+(type\s+)?\{([^}]*)\}\s+from\s+["']@punctul\/primitives(?:\/[a-z0-9-]+)*["'];?/g;

interface NormalizeAliases {
  /** Import alias for ejected hooks (e.g. "@/hooks/shinui"). */
  hooks: string;
  /** Import alias prefix for shared lib helpers (e.g. "@/lib/shinui"). */
  lib: string;
  /** Import alias for the cn/utils helper without extension (e.g. "@/lib/utils"). */
  utils?: string | undefined;
  /** Import alias prefix for ejected components (e.g. "@/components/shinui"). */
  components: string;
}

const DEFAULT_ALIASES: NormalizeAliases = {
  hooks: "@/hooks/shinui",
  lib: "@/lib/shinui",
  utils: "@/lib/utils",
  components: "@/components/shinui",
};

function rewritePrimitivesImports(content: string, aliases: NormalizeAliases): string {
  return content.replace(
    PRIMITIVES_IMPORT_RE,
    (match, keyword: string, typePrefix: string | undefined, rawNames: string) => {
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
          `${keyword} ${typePrefix ?? ""}{ ${group.join(", ")} } from "${aliases.hooks}/${targetFile}";`,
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
  let result = rewritePrimitivesImports(content, aliases)
    // Self-package client entries (e.g. "@punctul/core/codeblock/copy") resolve
    // to the ejected sibling subpath.
    .replace(
      /from\s+["']@punctul\/core\/([a-z0-9-]+(?:\/[a-z0-9-]+)?)["']/g,
      (_match, subpath: string) => `from "${components}/${subpath}"`,
    )
    .replace(/from\s+["']\.\/Slot["']/g, 'from "./slot"');

  for (const { sourceStem, targetStem } of CORE_UTIL_IMPORT_REWRITES) {
    const pattern = new RegExp(
      `from\\s+["'](?:\\.\\.\\/)+internal\\/(?:[a-z]+\\/)?${sourceStem}["']`,
      "g",
    );
    result = result.replace(pattern, `from "${lib}/${targetStem}"`);
  }

  if (/from\s+["']@punctul\/shared["']/.test(result)) {
    throw new Error(
      'Cannot normalize root "@punctul/shared" barrel import; import a subpath like "@punctul/shared/math".',
    );
  }

  return result
    .replace(/from\s+["']@punctul\/shared\/style["']/g, `from "${utilsAlias}"`)
    .replace(/from\s+["']@punctul\/shared\/constants["']/g, `from "${lib}/constants"`)
    .replace(/from\s+["']@punctul\/shared\/dom["']/g, `from "${lib}/dom"`)
    .replace(/from\s+["']@punctul\/shared\/math["']/g, `from "${lib}/math"`)
    .replace(/from\s+["']@punctul\/shared\/date["']/g, `from "${lib}/date"`)
    .replace(/from\s+["']@punctul\/shared\/ansi["']/g, `from "${lib}/ansi"`)
    .replace(/from\s+["']@punctul\/shared\/diff["']/g, `from "${lib}/diff"`)
    .replace(/from\s+["']@punctul\/shared\/text["']/g, `from "${lib}/search-text"`)
    .replace(/from\s+["']@punctul\/tokens["']/g, `from "${lib}/tokens"`);
}

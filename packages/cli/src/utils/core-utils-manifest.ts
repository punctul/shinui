export interface CoreUtilFileSpec {
  /** Path inside `packages/core/src/internal/`. */
  sourceFile: string;
  /** Emitted filename inside the consumer's `lib/` directory. */
  targetFile: string;
  /** Basename prefix/stem matched when classifying resolved imports (without extension). */
  sourceStem: string;
}

export interface CoreUtilManifestEntry {
  /** Registry item name (e.g. "slot", "option-group"). */
  name: string;
  /** Short registry description. */
  description: string;
  /** Static registry dependencies (primitive hook deps are discovered automatically). */
  registryDependencies: readonly string[];
  /** Source -> ejected file mappings for this util item. */
  files: readonly CoreUtilFileSpec[];
  /** Optional CSS path inside `packages/core/src/internal/` inlined into consuming components. */
  inlineCss?: string | undefined;
}

/**
 * Single source of truth for internal helper modules under
 * `packages/core/src/internal/` that ship as ejectable CLI `util` items.
 * Used by both `scripts/build-registry.ts` and `src/utils/normalize.ts`.
 */
export const CORE_UTILS_MANIFEST: readonly CoreUtilManifestEntry[] = [
  {
    name: "slot",
    description: "Clone-free element merging engine for the render prop",
    registryDependencies: ["cn", "dom"],
    files: [{ sourceFile: "render/Slot.tsx", targetFile: "slot.tsx", sourceStem: "Slot" }],
  },
  {
    name: "render",
    description: "Types-only render prop helpers for trigger composition",
    registryDependencies: [],
    files: [{ sourceFile: "render/render.ts", targetFile: "render.ts", sourceStem: "render" }],
  },
  {
    name: "portal",
    description: "SSR-safe portal that escapes ancestor overflow and stacking contexts",
    registryDependencies: [],
    files: [
      { sourceFile: "components/Portal.tsx", targetFile: "portal.tsx", sourceStem: "Portal" },
      {
        sourceFile: "components/portal-context.ts",
        targetFile: "portal-context.ts",
        sourceStem: "portal-context",
      },
    ],
  },
  {
    name: "render-trigger",
    description: "Shared render-prop dispatch for trigger/close components",
    registryDependencies: ["cn", "slot", "render"],
    files: [
      {
        sourceFile: "render/renderTrigger.tsx",
        targetFile: "render-trigger.tsx",
        sourceStem: "renderTrigger",
      },
    ],
  },
  {
    name: "render-button-trigger",
    description: "Button-backed render-prop dispatch for trigger/close components",
    registryDependencies: ["button", "slot", "render"],
    files: [
      {
        sourceFile: "render/renderButtonTrigger.tsx",
        targetFile: "render-button-trigger.tsx",
        sourceStem: "renderButtonTrigger",
      },
    ],
  },
  {
    name: "menu-core",
    description: "Shared roving-focus menu item engine for DropdownMenu, Menubar and ContextMenu",
    registryDependencies: ["cn", "dom"],
    files: [
      { sourceFile: "menu/menu-core.tsx", targetFile: "menu-core.tsx", sourceStem: "menu-core" },
    ],
    inlineCss: "menu/menu.css",
  },
  {
    name: "use-delayed-close",
    description: "Shared grace-period close timer for hover-driven floating surfaces",
    registryDependencies: [],
    files: [
      {
        sourceFile: "hooks/use-delayed-close.ts",
        targetFile: "use-delayed-close.ts",
        sourceStem: "use-delayed-close",
      },
    ],
  },
  {
    name: "use-hover-surface",
    description: "Shared hover/focus surface controller for Tooltip and HoverCard",
    registryDependencies: ["use-delayed-close"],
    files: [
      {
        sourceFile: "hooks/use-hover-surface.ts",
        targetFile: "use-hover-surface.ts",
        sourceStem: "use-hover-surface",
      },
    ],
  },
  {
    name: "use-swipe-dismiss",
    description: "Shared pointer swipe-to-dismiss gesture controller for drawers and toasts",
    registryDependencies: [],
    files: [
      {
        sourceFile: "hooks/use-swipe-dismiss.ts",
        targetFile: "use-swipe-dismiss.ts",
        sourceStem: "use-swipe-dismiss",
      },
    ],
  },
  {
    name: "use-inherited-density",
    description: "Resolves nearest ancestor density for portalled overlay surfaces",
    registryDependencies: [],
    files: [
      {
        sourceFile: "hooks/use-inherited-density.ts",
        targetFile: "use-inherited-density.ts",
        sourceStem: "use-inherited-density",
      },
    ],
  },
  {
    name: "option-group",
    description: "Shared accessible option group, label, and popup width sync for listboxes",
    registryDependencies: ["cn"],
    files: [
      {
        sourceFile: "components/OptionGroup.tsx",
        targetFile: "option-group.tsx",
        sourceStem: "OptionGroup",
      },
    ],
  },
  {
    name: "field",
    description: "Shared field shell: IDs, ARIA wiring, label, error, helper, and clear button",
    registryDependencies: ["cn", "dom", "icons"],
    files: [{ sourceFile: "components/field.tsx", targetFile: "field.tsx", sourceStem: "field" }],
  },
  {
    name: "icons",
    description: "Shared internal SVG glyphs for chevron, close, check, search, and copy controls",
    registryDependencies: [],
    files: [{ sourceFile: "components/icons.tsx", targetFile: "icons.tsx", sourceStem: "icons" }],
  },
];

/**
 * Matches a resolved file name under `packages/core/src/internal/` to its
 * owning manifest entry. Sorted longest-stem first so `renderButtonTrigger`
 * wins over `renderTrigger` and `render`.
 */
const UTIL_FILE_MATCHERS = CORE_UTILS_MANIFEST.flatMap((entry) =>
  entry.files.map((file) => ({
    stem: file.sourceStem,
    entryName: entry.name,
  })),
).toSorted((a, b) => b.stem.length - a.stem.length);

export function findCoreUtilByFileName(fileName: string): string | null {
  const stem = fileName.replace(/\.(tsx?|css)$/, "");
  for (const matcher of UTIL_FILE_MATCHERS) {
    if (stem === matcher.stem) return matcher.entryName;
  }
  return null;
}

/**
 * Precomputed `../internal/<group>/<sourceStem>` -> `<targetStem>` rewrite pairs, ordered
 * longest-first so prefixes never collide.
 */
export const CORE_UTIL_IMPORT_REWRITES: readonly {
  sourceStem: string;
  targetStem: string;
}[] = CORE_UTILS_MANIFEST.flatMap((entry) =>
  entry.files.map((file) => ({
    sourceStem: file.sourceStem,
    targetStem: file.targetFile.replace(/\.tsx?$/, ""),
  })),
).toSorted((a, b) => b.sourceStem.length - a.sourceStem.length);

/**
 * Builds the canonical `exportName -> target` map from hook items in two
 * passes so each hook's own entry file always wins over a sibling helper.
 */
export function buildHookExportMap<
  T extends { name: string; type: string; exports?: Record<string, string> | undefined },
>(items: Iterable<T>, mapToFileStem: boolean): Map<string, string> {
  const map = new Map<string, string>();
  const hooks = [...items].filter((item) => item.type === "hook" && item.exports);

  for (const item of hooks) {
    for (const [name, fileName] of Object.entries(item.exports!)) {
      const fileStem = fileName.replace(/\.tsx?$/, "");
      if (fileStem === item.name && !map.has(name)) {
        map.set(name, mapToFileStem ? fileStem : item.name);
      }
    }
  }
  for (const item of hooks) {
    for (const [name, fileName] of Object.entries(item.exports!)) {
      if (!map.has(name)) {
        map.set(name, mapToFileStem ? fileName.replace(/\.tsx?$/, "") : item.name);
      }
    }
  }
  return map;
}

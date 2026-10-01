import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, relative, resolve, sep } from "node:path";

const CLI_DIR = resolve(import.meta.dirname, "..");
const REPO_ROOT = resolve(CLI_DIR, "../..");
const CORE_SRC = resolve(REPO_ROOT, "packages/core/src");
const PRIMITIVES_SRC = resolve(REPO_ROOT, "packages/primitives/src");
const TOKENS_SRC = resolve(REPO_ROOT, "packages/tokens/src");
const SHARED_SRC = resolve(REPO_ROOT, "packages/shared/src");

interface RegistryFile {
  name: string;
  content: string;
}

interface RegistryItem {
  name: string;
  type: "component" | "hook" | "util";
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
  /**
   * Export map (hook items only): exported symbol name -> registry file name
   * the symbol lives in. Consumed by src/utils/normalize.ts at runtime to map
   * imported symbol names to ejected hook file basenames without re-parsing
   * source code.
   */
  exports?: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Shared import/export scanning helpers (used by both the component dependency
// scan and the hook module collector).
// ---------------------------------------------------------------------------

/** Matches the module specifier of `import ... from "x"`, `export ... from "x"` and side-effect `import "x"` statements. */
const MODULE_SPECIFIER_RE = /(\bfrom\s+|(?:^|[\s;}])import\s+)(["'])([^"']+)\2/g;

/** Returns every module specifier of a source file, in source order. */
function collectModuleSpecifiers(content: string): string[] {
  const specs: string[] = [];
  for (const match of content.matchAll(MODULE_SPECIFIER_RE)) {
    const spec = match[3];
    if (spec) specs.push(spec);
  }
  return specs;
}

function resolveModuleFile(specifier: string, baseDir: string): string | null {
  const candidates = [
    resolve(baseDir, specifier),
    resolve(baseDir, `${specifier}.ts`),
    resolve(baseDir, `${specifier}.tsx`),
    resolve(baseDir, specifier, "index.ts"),
    resolve(baseDir, specifier, "index.tsx"),
  ];
  for (const candidate of candidates) {
    if (
      existsSync(candidate) &&
      statSync(candidate).isFile() &&
      !candidate.includes("__tests__") &&
      (candidate.endsWith(".ts") || candidate.endsWith(".tsx"))
    ) {
      return candidate;
    }
  }
  return null;
}

/**
 * Resolves a module specifier to a real source file:
 * - relative specifiers resolve against the importing file's directory;
 * - self-package specifiers ("@punctul/core/<sub>") resolve against the core
 *   source root (they are internal aliases, not npm dependencies).
 */
function resolveSourceSpecifier(specifier: string, fromDir: string): string | null {
  if (specifier.startsWith(".")) return resolveModuleFile(specifier, fromDir);
  if (specifier.startsWith("@punctul/core/")) {
    return resolveModuleFile(specifier.slice("@punctul/core/".length), CORE_SRC);
  }
  return null;
}

type ResolvedTarget =
  | { kind: "styles" }
  | { kind: "utils"; file: string }
  | { kind: "component"; name: string }
  | { kind: "other" };

/** Classifies a resolved source file by the directory it lives in. */
function classifyResolvedTarget(
  resolved: string,
  componentNames: readonly string[],
): ResolvedTarget {
  const segs = relative(CORE_SRC, resolved).split(sep);
  const owner = segs[0] ?? "";
  if (segs.length < 2 || owner === "" || owner.startsWith(".")) return { kind: "other" };
  if (owner === "styles") return { kind: "styles" };
  if (owner === "utils") return { kind: "utils", file: segs[1] ?? "" };
  if (componentNames.includes(owner)) return { kind: "component", name: owner };
  return { kind: "other" };
}

const registry: Record<string, RegistryItem> = {};

// 1. Add Utility: cn
const cnContent = readFileSync(resolve(SHARED_SRC, "style/cn.ts"), "utf-8");
registry.cn = {
  name: "cn",
  type: "util",
  description: "Class name joining utility (clsx)",
  dependencies: ["clsx"],
  registryDependencies: [],
  files: [{ name: "utils.ts", content: cnContent }],
};

// 2. Add Tokens CSS & TypeScript helpers
const tokensCss = readFileSync(resolve(TOKENS_SRC, "tokens.css"), "utf-8");
const tokensTs = readFileSync(resolve(TOKENS_SRC, "index.ts"), "utf-8");
registry.tokens = {
  name: "tokens",
  type: "util",
  description: "ShinUI design tokens CSS custom properties and TypeScript helpers",
  dependencies: [],
  registryDependencies: [],
  files: [
    { name: "tokens.css", content: tokensCss },
    { name: "tokens.ts", content: tokensTs },
  ],
};

// 2.5. Add Base CSS (modal scroll lock + reduced-motion, layer anchor) + shared utilities + animations
const baseCss = readFileSync(resolve(CORE_SRC, "styles/base.css"), "utf-8");
const baseCssBody = baseCss.replace(/^@layer\s+base,\s*components;\s*\n?/m, "");
const sharedCss = readFileSync(resolve(CORE_SRC, "styles/shared.css"), "utf-8");
const animationsCss = readFileSync(resolve(CORE_SRC, "styles/animations.css"), "utf-8");
registry.base = {
  name: "base",
  type: "util",
  description:
    "ShinUI base styles: layer anchor, modal scroll lock and reduced-motion rules, shared structural utilities, and animations",
  dependencies: [],
  registryDependencies: [],
  files: [
    {
      name: "base.css",
      content: `@layer base, components;\n@import "./shared.css";\n@import "./animations.css";\n\n${baseCssBody}`,
    },
    { name: "shared.css", content: sharedCss },
    { name: "animations.css", content: animationsCss },
  ],
};

function concatSharedSubdir(subdir: string): string {
  const dirPath = resolve(SHARED_SRC, subdir);
  const files = readdirSync(dirPath)
    .filter((file) => file.endsWith(".ts") && file !== "index.ts" && !file.endsWith(".test.ts"))
    .toSorted();

  const importStatements: string[] = [];
  const bodies: string[] = [];

  for (const file of files) {
    const content = readFileSync(resolve(dirPath, file), "utf-8");
    const lines = content.split("\n");
    const bodyLines: string[] = [];
    let currentImport: string[] | null = null;

    for (const line of lines) {
      if (currentImport !== null) {
        currentImport.push(line);
        if (line.includes(";")) {
          importStatements.push(currentImport.join("\n"));
          currentImport = null;
        }
        continue;
      }
      if (/^import\s+/.test(line)) {
        if (line.includes(";")) {
          importStatements.push(line);
        } else {
          currentImport = [line];
        }
        continue;
      }
      bodyLines.push(line);
    }

    bodies.push(bodyLines.join("\n").trim());
  }

  const uniqueImports = [...new Set(importStatements)];
  return uniqueImports.length > 0
    ? `${uniqueImports.join("\n")}\n\n${bodies.join("\n\n")}\n`
    : `${bodies.join("\n\n")}\n`;
}

// 3. Add Utility: constants
registry.constants = {
  name: "constants",
  type: "util",
  description: "ShinUI standard keyboard keys and timing constants",
  dependencies: [],
  registryDependencies: [],
  files: [{ name: "constants.ts", content: concatSharedSubdir("constants") }],
};

// 4. Add Utility: dom
registry.dom = {
  name: "dom",
  type: "util",
  description: "SSR-safe DOM and React ref/event utilities",
  dependencies: [],
  registryDependencies: [],
  files: [{ name: "dom.ts", content: concatSharedSubdir("dom") }],
};

// 5. Add Utility: math
registry.math = {
  name: "math",
  type: "util",
  description: "Mathematical range helpers and high-performance SVG path algorithms",
  dependencies: [],
  registryDependencies: [],
  files: [{ name: "math.ts", content: concatSharedSubdir("math") }],
};

// 6. Add Utility: date
const dateContent = readFileSync(resolve(SHARED_SRC, "date/index.ts"), "utf-8");
const calendarSystemContent = readFileSync(resolve(SHARED_SRC, "date/calendar-system.ts"), "utf-8");
registry.date = {
  name: "date",
  type: "util",
  description: "Zero-dependency pure date manipulation, calendar grid and calendar-system helpers",
  dependencies: [],
  registryDependencies: [],
  files: [
    { name: "date.ts", content: dateContent },
    { name: "calendar-system.ts", content: calendarSystemContent },
  ],
};

// 7. Add Utility: slot (clone-free element merging engine for the render prop)
const slotContent = readFileSync(resolve(CORE_SRC, "utils/Slot.tsx"), "utf-8");
registry.slot = {
  name: "slot",
  type: "util",
  description: "Clone-free element merging engine for the render prop",
  dependencies: [],
  registryDependencies: ["cn", "dom"],
  files: [{ name: "slot.tsx", content: slotContent }],
};

// 8. Add Utility: render (types-only render prop helpers)
const renderContent = readFileSync(resolve(CORE_SRC, "utils/render.ts"), "utf-8");
registry.render = {
  name: "render",
  type: "util",
  description: "Types-only render prop helpers for trigger composition",
  dependencies: [],
  registryDependencies: [],
  files: [{ name: "render.ts", content: renderContent }],
};

// 8b. Add Utility: portal (SSR-safe portal for floating overlay content)
const portalContent = readFileSync(resolve(CORE_SRC, "utils/Portal.tsx"), "utf-8");
const portalContextContent = readFileSync(resolve(CORE_SRC, "utils/portal-context.ts"), "utf-8");
registry.portal = {
  name: "portal",
  type: "util",
  description: "SSR-safe portal that escapes ancestor overflow and stacking contexts",
  dependencies: [],
  registryDependencies: [],
  files: [
    { name: "portal.tsx", content: portalContent },
    { name: "portal-context.ts", content: portalContextContent },
  ],
};

// 8c. Add Utility: render-trigger (shared render-prop dispatch for triggers)
const renderTriggerContent = readFileSync(resolve(CORE_SRC, "utils/renderTrigger.tsx"), "utf-8");
registry["render-trigger"] = {
  name: "render-trigger",
  type: "util",
  description: "Shared render-prop dispatch for trigger/close components",
  dependencies: [],
  registryDependencies: ["cn", "slot", "render"],
  files: [{ name: "render-trigger.tsx", content: renderTriggerContent }],
};

// 8c-2. Add Utility: render-button-trigger (Button-backed trigger/close dispatch)
const renderButtonTriggerContent = readFileSync(
  resolve(CORE_SRC, "utils/renderButtonTrigger.tsx"),
  "utf-8",
);
registry["render-button-trigger"] = {
  name: "render-button-trigger",
  type: "util",
  description: "Button-backed render-prop dispatch for trigger/close components",
  dependencies: [],
  registryDependencies: ["button", "slot", "render"],
  files: [{ name: "render-button-trigger.tsx", content: renderButtonTriggerContent }],
};

// 8d. Add Utility: menu-core (shared menu item engine for menu surfaces)
const menuCoreContent = readFileSync(resolve(CORE_SRC, "utils/menu-core.tsx"), "utf-8");
const menuCoreCss = readFileSync(resolve(CORE_SRC, "utils/menu.css"), "utf-8");
registry["menu-core"] = {
  name: "menu-core",
  type: "util",
  description: "Shared roving-focus menu item engine for DropdownMenu, Menubar and ContextMenu",
  dependencies: [],
  registryDependencies: ["cn", "dom"],
  files: [{ name: "menu-core.tsx", content: menuCoreContent }],
};

// 8e. Add Utility: use-delayed-close (shared hover grace-period timer)
const useDelayedCloseContent = readFileSync(
  resolve(CORE_SRC, "utils/use-delayed-close.ts"),
  "utf-8",
);
registry["use-delayed-close"] = {
  name: "use-delayed-close",
  type: "util",
  description: "Shared grace-period close timer for hover-driven floating surfaces",
  dependencies: [],
  registryDependencies: [],
  files: [{ name: "use-delayed-close.ts", content: useDelayedCloseContent }],
};

// 8f. Add Utility: use-hover-surface (shared hover + focus preview controller)
const useHoverSurfaceContent = readFileSync(
  resolve(CORE_SRC, "utils/use-hover-surface.ts"),
  "utf-8",
);
registry["use-hover-surface"] = {
  name: "use-hover-surface",
  type: "util",
  description: "Shared hover/focus surface controller for Tooltip and HoverCard",
  dependencies: [],
  registryDependencies: ["use-delayed-close"],
  files: [{ name: "use-hover-surface.ts", content: useHoverSurfaceContent }],
};

// 9. Scan Components in packages/core/src
const componentDirs = readdirSync(CORE_SRC)
  .filter((dir) => {
    const full = resolve(CORE_SRC, dir);
    return (
      statSync(full).isDirectory() && dir !== "styles" && dir !== "utils" && dir !== "__tests__"
    );
  })
  .toSorted();

for (const comp of componentDirs) {
  const dirPath = resolve(CORE_SRC, comp);
  const files: RegistryFile[] = [];
  const compFiles = readdirSync(dirPath).toSorted();

  for (const file of compFiles) {
    if (file.endsWith(".tsx") || file.endsWith(".ts") || file.endsWith(".css")) {
      if (!file.includes(".test.")) {
        files.push({
          name: file,
          content: readFileSync(resolve(dirPath, file), "utf-8"),
        });
      }
    }
  }

  // Nested entries (e.g. button/interactive/index.ts, codeblock/copy/index.ts)
  // are part of the component and must be ejected alongside it.
  for (const sub of readdirSync(dirPath).toSorted()) {
    if (sub === "__tests__") continue;
    const subDir = resolve(dirPath, sub);
    if (!statSync(subDir).isDirectory()) continue;
    if (!existsSync(resolve(subDir, "index.ts"))) continue;
    for (const file of readdirSync(subDir).toSorted()) {
      if ((file.endsWith(".tsx") || file.endsWith(".ts")) && !file.includes(".test.")) {
        files.push({
          name: `${sub}/${file}`,
          content: readFileSync(resolve(subDir, file), "utf-8"),
        });
      }
    }
  }

  // Determine dependencies from a real import scan: every import/export-from
  // specifier is resolved against the component directory (existsSync-based,
  // like resolveModuleFile), so cross-component dependencies are detected by
  // where an import lands rather than by its string shape. This naturally
  // handles capitalized paths ("../CopyButton"), bare directories ("../button")
  // and skips files that merely look like components (e.g. "../types").
  const deps: string[] = [];
  const regDeps: string[] = ["base", "cn"];

  const specifiersByFile = files.map((f) => collectModuleSpecifiers(f.content));
  const allSpecifiers = specifiersByFile.flat();
  const hasSpecifier = (prefix: string): boolean =>
    allSpecifiers.some((s) => s === prefix || s.startsWith(`${prefix}/`));

  if (hasSpecifier("@floating-ui/dom")) {
    deps.push("@floating-ui/dom");
  }

  if (hasSpecifier("@punctul/shared/constants")) {
    regDeps.push("constants");
  }
  if (hasSpecifier("@punctul/shared/dom")) {
    regDeps.push("dom");
  }
  if (hasSpecifier("@punctul/shared/math") || allSpecifiers.includes("@punctul/shared")) {
    regDeps.push("math");
  }
  if (hasSpecifier("@punctul/shared/date") || comp === "date-picker") {
    // date-picker delegates all date math to the calendar it embeds but keeps
    // the direct dep so its ejected bundle stays self-describing.
    regDeps.push("date");
  }

  // Relative specifiers resolve against the importing file; self-package
  // specifiers ("@punctul/core/<dir>") resolve through the source root. Both are
  // collected in source order: relative imports first (all files), then
  // self-package imports (all files), matching the historical push order.
  const relativeTargets: string[] = [];
  const selfTargets: string[] = [];
  for (const [index, file] of files.entries()) {
    const fromDir = resolve(CORE_SRC, comp, dirname(file.name));
    for (const spec of specifiersByFile[index] ?? []) {
      const resolved = resolveSourceSpecifier(spec, fromDir);
      if (!resolved) continue;
      if (spec.startsWith(".")) relativeTargets.push(resolved);
      else selfTargets.push(resolved);
    }
  }
  const resolvedTargets = [...relativeTargets, ...selfTargets];

  // Shared lib helpers (utils/Slot -> slot, utils/render -> render) and the
  // stylesheet/cross-component classification. Imports resolving inside this
  // component (including nested entries like button/interactive) and inside
  // styles/ are not dependencies.
  const utilTargets = new Set<string>();
  const crossTargets: string[] = [];
  for (const resolved of resolvedTargets) {
    const target = classifyResolvedTarget(resolved, componentDirs);
    if (target.kind === "utils") {
      const name = target.file.startsWith("Slot")
        ? "slot"
        : target.file.startsWith("renderButtonTrigger")
          ? "render-button-trigger"
          : target.file.startsWith("renderTrigger")
            ? "render-trigger"
            : target.file.startsWith("render")
              ? "render"
              : target.file.startsWith("menu-core")
                ? "menu-core"
                : target.file.startsWith("Portal") || target.file.startsWith("portal-context")
                  ? "portal"
                  : target.file.startsWith("use-delayed-close")
                    ? "use-delayed-close"
                    : target.file.startsWith("use-hover-surface")
                      ? "use-hover-surface"
                      : null;
      if (name) utilTargets.add(name);
    } else if (target.kind === "component" && target.name !== comp) {
      crossTargets.push(target.name);
    }
  }
  if (utilTargets.has("slot")) {
    regDeps.push("slot");
  }
  if (utilTargets.has("render")) {
    regDeps.push("render");
  }
  if (utilTargets.has("render-trigger")) {
    regDeps.push("render-trigger");
  }
  if (utilTargets.has("render-button-trigger")) {
    regDeps.push("render-button-trigger");
  }
  if (utilTargets.has("portal")) {
    regDeps.push("portal");
  }
  if (utilTargets.has("menu-core")) {
    regDeps.push("menu-core");
    const cssFile = files.find((f) => f.name === `${comp}.css`);
    if (cssFile) {
      cssFile.content = `${menuCoreCss}\n\n${cssFile.content}`;
    }
  }
  if (utilTargets.has("use-delayed-close")) {
    regDeps.push("use-delayed-close");
  }
  if (utilTargets.has("use-hover-surface")) {
    regDeps.push("use-hover-surface");
  }
  if (hasSpecifier("@punctul/tokens")) {
    regDeps.push("tokens");
  }
  for (const dir of crossTargets) {
    if (!regDeps.includes(dir)) {
      regDeps.push(dir);
    }
  }

  // Hook dependencies from @punctul/primitives are linked by imported name in
  // step 10.5 (precise), so no substring matching is needed here.

  registry[comp] = {
    name: comp,
    type: "component",
    description: `ShinUI ${comp} component`,
    dependencies: deps,
    registryDependencies: regDeps,
    files,
  };
}

// 10. Scan Hooks in packages/primitives/src
function extractExportedNames(content: string): string[] {
  const names = new Set<string>();
  const declarationRe =
    /\bexport\s+(?:async\s+)?(?:function|const|let|var|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g;
  for (const match of content.matchAll(declarationRe)) {
    const name = match[1];
    if (name) names.add(name);
  }
  const listRe = /\bexport\s+(?:type\s+)?\{([^}]*)\}/g;
  for (const match of content.matchAll(listRe)) {
    for (const spec of (match[1] ?? "").split(",")) {
      const cleaned = spec.trim().replace(/^type\s+/, "");
      if (!cleaned) continue;
      const parts = cleaned.split(/\s+as\s+/);
      const exported = (parts[1] ?? parts[0])?.trim();
      if (exported) names.add(exported);
    }
  }
  return [...names];
}

function collectModuleFiles(
  entryPath: string,
  baseDir: string,
  out = new Map<string, string>(),
): Map<string, string> {
  if (out.has(entryPath)) return out;
  const content = readFileSync(entryPath, "utf-8");
  out.set(entryPath, content);

  for (const match of content.matchAll(MODULE_SPECIFIER_RE)) {
    const specifier = match[3];
    if (!specifier?.startsWith(".")) continue;
    const resolved = resolveModuleFile(specifier, baseDir);
    if (resolved) collectModuleFiles(resolved, dirname(resolved), out);
  }
  return out;
}

/**
 * Hook modules are flattened into one directory on ejection. Flattened file
 * names are namespaced with the owning hook item name (e.g. use-form's
 * internal types.ts becomes use-form-types.ts) so two hooks bundling distinct
 * modules with the same basename can never overwrite each other. The entry
 * module already carries the item name and keeps its own name.
 */
function flatHookFileName(hookName: string, sourcePath: string, entryPath: string): string {
  if (sourcePath === entryPath && basename(sourcePath) === "index.ts") {
    return `${hookName}.ts`;
  }
  const base = basename(sourcePath);
  const stem = base.replace(/\.tsx?$/, "");
  return stem === hookName || stem.startsWith(`${hookName}-`) ? base : `${hookName}-${base}`;
}

/**
 * Relative imports between collected modules collapse to same-directory
 * specifiers on ejection, pointing at the namespaced flat file names.
 */
function rewriteRelativeImports(
  content: string,
  sourcePath: string,
  flatNames: Map<string, string>,
): string {
  return content.replace(
    MODULE_SPECIFIER_RE,
    (match, prefix: string, quote: string, specifier: string) => {
      if (!specifier.startsWith(".")) return match;
      const resolved = resolveModuleFile(specifier, dirname(sourcePath));
      const flat = resolved ? flatNames.get(resolved) : undefined;
      if (!flat) return match;
      return `${prefix}${quote}./${flat.replace(/\.tsx?$/, "")}${quote}`;
    },
  );
}

// export name -> hook item name, used to link component imports to hook items
const hookExportMap = new Map<string, string>();

const hookCategories = ["state", "a11y", "performance", "sensors", "form", "overlay", "motion"];
for (const cat of hookCategories) {
  const catPath = resolve(PRIMITIVES_SRC, cat);
  if (!existsSync(catPath)) continue;

  interface HookSource {
    name: string;
    entryPath: string;
  }

  const hookSources: HookSource[] = [];
  for (const entry of readdirSync(catPath).toSorted()) {
    const fullPath = resolve(catPath, entry);
    if (entry.startsWith("use-") && (entry.endsWith(".ts") || entry.endsWith(".tsx"))) {
      hookSources.push({
        name: entry.replace(/\.tsx?$/, ""),
        entryPath: fullPath,
      });
      continue;
    }
    if (entry.startsWith("use-") && statSync(fullPath).isDirectory()) {
      const indexPath = resolve(fullPath, "index.ts");
      if (existsSync(indexPath)) {
        hookSources.push({ name: entry, entryPath: indexPath });
      }
    }
  }
  hookSources.sort((a, b) => a.name.localeCompare(b.name));

  for (const { name: hookName, entryPath } of hookSources) {
    const moduleFiles = [...collectModuleFiles(entryPath, dirname(entryPath)).entries()];
    const combinedContent = moduleFiles.map(([, fileContent]) => fileContent).join("\n");

    // Flattened, namespaced file name for every collected module.
    const flatNames = new Map<string, string>();
    for (const [sourcePath] of moduleFiles) {
      flatNames.set(sourcePath, flatHookFileName(hookName, sourcePath, entryPath));
    }

    // Export map: exported symbol name -> registry file name it lives in.
    const hookExports = new Map<string, string>();
    for (const [sourcePath, fileContent] of moduleFiles) {
      for (const name of extractExportedNames(fileContent)) {
        if (!hookExports.has(name)) {
          hookExports.set(name, flatNames.get(sourcePath) ?? basename(sourcePath));
        }
      }
    }

    const hookRegDeps: string[] = [];
    const hookNpmDeps: string[] = [];
    if (combinedContent.includes("@punctul/shared/constants")) {
      hookRegDeps.push("constants");
    }
    if (combinedContent.includes("@punctul/shared/dom")) {
      hookRegDeps.push("dom");
    }
    if (combinedContent.includes("@punctul/shared/math")) {
      hookRegDeps.push("math");
    }
    if (combinedContent.includes("@punctul/shared/style")) {
      hookRegDeps.push("cn");
    }
    if (
      combinedContent.includes('"@floating-ui/dom"') ||
      combinedContent.includes("'@floating-ui/dom'")
    ) {
      hookNpmDeps.push("@floating-ui/dom");
    }

    registry[hookName] = {
      name: hookName,
      type: "hook",
      description: `ShinUI ${hookName} primitive hook`,
      dependencies: hookNpmDeps,
      registryDependencies: hookRegDeps,
      files: moduleFiles.map(([sourcePath, content]) => ({
        name: flatNames.get(sourcePath) ?? basename(sourcePath),
        content: rewriteRelativeImports(content, sourcePath, flatNames),
      })),
      exports: Object.fromEntries(hookExports),
    };
  }
}

// Build hookExportMap in two passes so each hook's own canonical entry file
// always wins over a sibling hook that happens to bundle it as a helper.
for (const item of Object.values(registry)) {
  if (item.type !== "hook" || !item.exports) continue;
  for (const [name, fileName] of Object.entries(item.exports)) {
    if (fileName.replace(/\.tsx?$/, "") === item.name && !hookExportMap.has(name)) {
      hookExportMap.set(name, item.name);
    }
  }
}
for (const item of Object.values(registry)) {
  if (item.type !== "hook" || !item.exports) continue;
  for (const name of Object.keys(item.exports)) {
    if (!hookExportMap.has(name)) {
      hookExportMap.set(name, item.name);
    }
  }
}

// 10.5. Link component and util imports from @punctul/primitives to their hook items
for (const item of Object.values(registry)) {
  if (item.type !== "component" && item.type !== "util") continue;

  const importedNames = new Set<string>();
  for (const file of item.files) {
    const importRe =
      /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+["']@punctul\/primitives(?:\/[a-z0-9-]+)*["']/g;
    for (const match of file.content.matchAll(importRe)) {
      for (const spec of (match[1] ?? "").split(",")) {
        const cleaned = spec.trim().replace(/^type\s+/, "");
        if (!cleaned) continue;
        const imported = cleaned.split(/\s+as\s+/)[0]?.trim();
        if (imported) importedNames.add(imported);
      }
    }
  }

  for (const importedName of importedNames) {
    const hookItemName = hookExportMap.get(importedName);
    if (hookItemName && !item.registryDependencies.includes(hookItemName)) {
      item.registryDependencies.push(hookItemName);
    }
  }
}

// 10.6. Propagate npm dependencies across all transitive registry deps
// (must run after 10.5 so hook npm deps like @floating-ui/dom propagate too).
let dependenciesChanged = true;
while (dependenciesChanged) {
  dependenciesChanged = false;
  for (const item of Object.values(registry)) {
    for (const regDep of item.registryDependencies) {
      const depItem = registry[regDep];
      if (!depItem) continue;
      for (const npmDep of depItem.dependencies) {
        if (!item.dependencies.includes(npmDep)) {
          item.dependencies.push(npmDep);
          dependenciesChanged = true;
        }
      }
    }
  }
}

// 11. Write to packages/cli/src/registry/components.json
const registryDir = resolve(CLI_DIR, "src/registry");
mkdirSync(registryDir, { recursive: true });
writeFileSync(
  resolve(registryDir, "components.json"),
  `${JSON.stringify(registry, null, 2)}\n`,
  "utf-8",
);

console.log(
  `✅ Generated registry with ${Object.keys(registry).length} items (${componentDirs.length} components, ${Object.values(registry).filter((r) => r.type === "hook").length} hooks, ${Object.values(registry).filter((r) => r.type === "util").length} utils) successfully!`,
);

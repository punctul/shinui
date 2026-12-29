import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import {
  prependUseClient,
  reexecWithoutSideEffectsIfNeeded,
  runWithConcurrency,
  SAFE_JSX,
  SAFE_MINIFY,
  toCjsOutdir,
} from "../../../scripts/lib/build-package";
import { walkFiles } from "../../../scripts/lib/files";
import { collectReachableFiles } from "../../../scripts/lib/module-graph";

const PKG_DIR = resolve(import.meta.dirname, "..");
if (reexecWithoutSideEffectsIfNeeded(PKG_DIR, resolve(import.meta.dirname, "build.ts"))) {
  process.exit(0);
}
const SRC_DIR = resolve(PKG_DIR, "src");

const USE_CLIENT_DIRECTIVE_RE = /^(?:\s*\/\*[\s\S]*?\*\/|\s*\/\/[^\n]*)*\s*["']use client["']\s*;?/;

const sourceFiles = walkFiles(SRC_DIR, {
  extensions: [".ts", ".tsx"],
  skipDirs: ["__tests__", "node_modules", "dist"],
});

// Self-package specifiers (e.g. "@punctul/core/codeblock/copy") stay external so
// per-entry client boundaries survive bundling instead of being inlined.
const selfSpecifiers = new Set<string>();
for (const file of sourceFiles) {
  const content = readFileSync(file, "utf-8");
  for (const match of content.matchAll(/from\s+["'](@punctul\/core(?:\/[^"']+)?)["']/g)) {
    if (match[1]) selfSpecifiers.add(match[1]);
  }
}

const EXTERNALS = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "@punctul/primitives",
  "@punctul/primitives/a11y",
  "@punctul/primitives/overlay",
  "@punctul/primitives/state",
  "@punctul/primitives/performance",
  "@punctul/primitives/sensors",
  "@punctul/primitives/form",
  "@punctul/primitives/motion",
  "@punctul/shared",
  "@punctul/shared/constants",
  "@punctul/shared/dom",
  "@punctul/shared/math",
  "@punctul/shared/style",
  "@punctul/shared/date",
  "@punctul/shared/text",
  "@punctul/shared/ansi",
  "@punctul/shared/diff",
  "@punctul/tokens",
  "@floating-ui/dom",
  "clsx",
  ...selfSpecifiers,
];

// 1. Automatically detect all subpaths containing index.ts
const components = readdirSync(SRC_DIR).filter((dir) => {
  const fullPath = resolve(SRC_DIR, dir);
  return (
    statSync(fullPath).isDirectory() &&
    dir !== "styles" &&
    dir !== "internal" &&
    readdirSync(fullPath).includes("index.ts")
  );
});

interface BuildEntry {
  entry: string;
  outdir: string;
}

const subpaths: BuildEntry[] = [
  { entry: resolve(SRC_DIR, "index.ts"), outdir: resolve(PKG_DIR, "dist") },
];

for (const comp of components) {
  subpaths.push({
    entry: resolve(SRC_DIR, comp, "index.ts"),
    outdir: resolve(PKG_DIR, "dist", comp),
  });

  // Nested entries (e.g. src/button/interactive/index.ts) become their own
  // bundles so client islands keep their "use client" boundary instead of
  // tainting the whole component subpath.
  for (const nested of readdirSync(resolve(SRC_DIR, comp))) {
    if (nested === "__tests__") continue;
    const nestedDir = resolve(SRC_DIR, comp, nested);
    if (!statSync(nestedDir).isDirectory()) continue;
    if (existsSync(resolve(nestedDir, "index.ts"))) {
      subpaths.push({
        entry: resolve(nestedDir, "index.ts"),
        outdir: resolve(PKG_DIR, "dist", comp, nested),
      });
    }
  }
}

// Build every ESM entry in one pass with shared chunks. Per-entry builds would
// inline ChartTooltip/ChartGrid/etc. into every chart bundle, duplicating the
// same kilobytes across subpaths.
const rootEntry = resolve(SRC_DIR, "index.ts");
const esmResult = await Bun.build({
  entrypoints: subpaths.filter(({ entry }) => entry !== rootEntry).map(({ entry }) => entry),
  root: SRC_DIR,
  outdir: resolve(PKG_DIR, "dist"),
  format: "esm",
  splitting: true,
  external: EXTERNALS,
  jsx: SAFE_JSX,
  minify: SAFE_MINIFY,
  sourcemap: false,
});
if (!esmResult.success) {
  for (const log of esmResult.logs) console.error(log);
  throw new Error("Bun.build failed for @punctul/core ESM entries");
}

const nonRootSubpaths = subpaths.filter(({ entry }) => entry !== rootEntry);
const rootSubpath = subpaths.find(({ entry }) => entry === rootEntry);

if (rootSubpath) {
  const { entry, outdir } = rootSubpath;
  // The root barrel is emitted as a thin re-export shim pointing at the built
  // per-component bundles. Bundling it into one module would merge client and
  // server components under a single "use client" directive; as a shim each
  // component keeps its own RSC/client boundary.
  const source = readFileSync(entry, "utf-8");
  const normalized = source.replace(/export[^;]*?from\s*"[^"]*";/g, (statement) =>
    statement.replace(/\s+/g, " ").trim(),
  );

  const esmLines: string[] = [];
  const cjsChunks: string[] = [];
  let matched = 0;
  for (const line of normalized.split("\n")) {
    const star = line.match(/^export \* from "\.\/([^"]+)";$/);
    if (star?.[1]) {
      esmLines.push(`export * from "./${star[1]}/index.js";`);
      cjsChunks.push(`...require("./${star[1]}/index.cjs")`);
      matched += 1;
      continue;
    }
    const named = line.match(/^export \{([^}]+)\} from "\.\/([^"]+)";$/);
    if (named?.[1] && named[2]) {
      const specs = named[1]
        .split(",")
        .map((spec) => spec.trim())
        .filter((spec) => spec !== "" && !spec.startsWith("type "));
      if (specs.length === 0) {
        throw new Error(`Root barrel shim: export from "./${named[2]}" has no runtime exports`);
      }
      esmLines.push(`export { ${specs.join(", ")} } from "./${named[2]}/index.js";`);
      for (const spec of specs) {
        const [localName, aliasName] = spec.split(/\s+as\s+/).map((s) => s.trim());
        const exported = aliasName || localName;
        cjsChunks.push(`${exported}: require("./${named[2]}/index.cjs").${localName}`);
      }
      matched += 1;
    }
  }

  const declared = (normalized.match(/export[^;]*?from\s*"[^"]*";/g) ?? []).length;
  if (matched !== declared) {
    throw new Error(
      `Root barrel shim: matched ${matched}/${declared} export statements in src/index.ts`,
    );
  }

  mkdirSync(outdir, { recursive: true });
  mkdirSync(resolve(PKG_DIR, "dist/cjs"), { recursive: true });
  writeFileSync(resolve(outdir, "index.js"), `${esmLines.join("\n")}\n`, "utf-8");
  writeFileSync(
    resolve(PKG_DIR, "dist/cjs/index.cjs"),
    `"use strict";\nmodule.exports = {\n${cjsChunks.map((chunk) => `  ${chunk},`).join("\n")}\n};\n`,
    "utf-8",
  );
}

await runWithConcurrency(nonRootSubpaths, 8, async ({ entry, outdir }) => {
  // CJS build (emitted as .cjs so it stays CommonJS under "type": "module")
  const cjsOutdir = toCjsOutdir(PKG_DIR, outdir);
  const cjsResult = await Bun.build({
    entrypoints: [entry],
    outdir: cjsOutdir,
    naming: "[name].cjs",
    format: "cjs",
    external: EXTERNALS,
    jsx: SAFE_JSX,
    minify: SAFE_MINIFY,
    sourcemap: false,
  });
  if (!cjsResult.success) {
    for (const log of cjsResult.logs) console.error(log);
    throw new Error(`Bun.build failed for ${entry} (cjs)`);
  }

  // Preserve the 'use client' directive when a *reachable* module declares it.
  const reachable = [...collectReachableFiles(entry)];
  const hasUseClient = reachable.some((file) =>
    USE_CLIENT_DIRECTIVE_RE.test(readFileSync(file, "utf-8")),
  );

  if (hasUseClient) {
    prependUseClient(resolve(outdir, "index.js"));
    prependUseClient(resolve(cjsOutdir, "index.cjs"));
  }
});

// 2. Bundle CSS following src/styles/index.css as the single source of truth.
mkdirSync(resolve(PKG_DIR, "dist"), { recursive: true });
const stylesDir = resolve(SRC_DIR, "styles");
const stylesIndex = resolve(stylesDir, "index.css");
if (!existsSync(stylesIndex)) {
  throw new Error(`Missing CSS manifest: ${stylesIndex}`);
}

let combinedCss = `/** ShinUI Core Components Styles - Auto-Generated */\n`;
const indexCss = readFileSync(stylesIndex, "utf-8");
const importRe = /@import\s+"([^"]+)";/g;
for (const match of indexCss.matchAll(importRe)) {
  const rel = match[1];
  if (!rel) continue;
  const file = resolve(stylesDir, rel);
  if (!existsSync(file)) {
    throw new Error(`styles/index.css references missing stylesheet: ${rel}`);
  }
  combinedCss += `\n/* ${rel.replace(/^\.\.\//, "").replace(/^\.\//, "")} */\n`;
  combinedCss += `${readFileSync(file, "utf-8")}\n`;
}
writeFileSync(resolve(PKG_DIR, "dist/styles.css"), combinedCss, "utf-8");

// 3. Emit per-component CSS entries for consumers that do not want the full
// stylesheet. `dist/base.css` carries the layer anchor, structural utilities and
// shared keyframes; every `dist/<component>/style.css` carries the component's
// co-located CSS plus the CSS of the components it composes.
const styleOrder = new Map<string, number>();
const componentImportRe = /@import\s+"\.\.\/([a-z0-9-]+)\/\1\.css";/g;
let order = 0;
for (const match of indexCss.matchAll(componentImportRe)) {
  const name = match[1];
  if (name) styleOrder.set(name, order++);
}

const baseCssFiles = ["base.css", "shared.css", "animations.css"].map((file) =>
  resolve(stylesDir, file),
);
const baseCss = [
  "/** ShinUI Core Base Styles - token layer anchor, structural utilities, animations */",
  ...baseCssFiles.filter((file) => existsSync(file)).map((file) => readFileSync(file, "utf-8")),
].join("\n");
writeFileSync(resolve(PKG_DIR, "dist/base.css"), baseCss, "utf-8");

for (const comp of components) {
  const componentCss = resolve(SRC_DIR, comp, `${comp}.css`);
  if (!existsSync(componentCss)) continue;

  const reachable = new Set<string>();
  const componentDir = resolve(SRC_DIR, comp);
  for (const { entry } of subpaths) {
    if (entry.startsWith(`${componentDir}${sep}`)) {
      collectReachableFiles(entry, {
        srcDir: SRC_DIR,
        followSelfPrefix: "@punctul/core/",
        seen: reachable,
      });
    }
  }
  const dependencies = new Set<string>();
  let usesMenuCore = false;

  for (const file of reachable) {
    const rel = relative(SRC_DIR, file);
    const [owner] = rel.split(/[\\/]/);
    if (!owner) continue;
    if (owner === "internal") {
      if (rel.includes("menu-core")) usesMenuCore = true;
      continue;
    }
    if (owner === comp || owner === "styles" || owner === "__tests__") continue;
    if (components.includes(owner)) dependencies.add(owner);
  }

  const orderedDeps = [...dependencies].sort(
    (a, b) =>
      (styleOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
      (styleOrder.get(b) ?? Number.MAX_SAFE_INTEGER),
  );

  const chunks = [`/** ShinUI Core ${comp} styles - base.css must be imported first */`];
  if (usesMenuCore) {
    chunks.push(readFileSync(resolve(SRC_DIR, "internal/menu/menu.css"), "utf-8"));
  }
  for (const dep of orderedDeps) {
    const depCss = resolve(SRC_DIR, dep, `${dep}.css`);
    if (existsSync(depCss)) chunks.push(readFileSync(depCss, "utf-8"));
  }
  chunks.push(readFileSync(componentCss, "utf-8"));

  mkdirSync(resolve(PKG_DIR, "dist", comp), { recursive: true });
  writeFileSync(resolve(PKG_DIR, "dist", comp, "style.css"), chunks.join("\n"), "utf-8");
}

console.log(
  `✅ Built @punctul/core ESM, CJS (${subpaths.length} entrypoints), dist/styles.css, dist/base.css and per-component CSS (${components.length} components) successfully!`,
);

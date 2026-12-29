import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

interface SubpathPackage {
  name: string;
  dir: string;
  /** Directories under src/ that never map to a subpath export */
  nonSubpathDirs: string[];
}

const ROOT_DIR = resolve(import.meta.dirname, "..");

const PACKAGES: SubpathPackage[] = [
  {
    name: "@punctul/core",
    dir: "packages/core",
    nonSubpathDirs: ["styles", "internal", "__tests__"],
  },
  {
    name: "@punctul/primitives",
    dir: "packages/primitives",
    nonSubpathDirs: ["__tests__"],
  },
  {
    name: "@punctul/shared",
    dir: "packages/shared",
    nonSubpathDirs: ["__tests__"],
  },
  {
    name: "@punctul/tokens",
    dir: "packages/tokens",
    nonSubpathDirs: ["__tests__"],
  },
];

const errors: string[] = [];
const warnings: string[] = [];

for (const pkg of PACKAGES) {
  const pkgDir = resolve(ROOT_DIR, pkg.dir);
  const srcDir = resolve(pkgDir, "src");
  const manifestPath = resolve(pkgDir, "package.json");

  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as {
    exports?: Record<string, unknown>;
  };
  const exports = manifest.exports ?? {};

  // 1. Export keys must reference existing source directories with an index.ts
  // (string-valued exports such as "./tokens.css" are validated by target later).
  const exportSubpaths = Object.entries(exports)
    .filter(([key, value]) => key !== "." && typeof value === "object" && value !== null)
    .map(([key]) => key.replace(/^\.\//, ""));

  for (const subpath of exportSubpaths) {
    const sourceDir = resolve(srcDir, subpath);
    if (!existsSync(sourceDir) || !statSync(sourceDir).isDirectory()) {
      errors.push(`${pkg.name}: export "./${subpath}" has no src/${subpath} directory`);
    } else if (!existsSync(resolve(sourceDir, "index.ts"))) {
      errors.push(`${pkg.name}: export "./${subpath}" is missing src/${subpath}/index.ts`);
    }
  }

  // 2. Every source directory (and 2-level nested entry) with an index.ts must have a subpath export
  const exportSet = new Set(exportSubpaths);
  for (const entry of readdirSync(srcDir)) {
    if (pkg.nonSubpathDirs.includes(entry)) continue;
    const entryDir = resolve(srcDir, entry);
    if (!statSync(entryDir).isDirectory()) continue;
    if (existsSync(resolve(entryDir, "index.ts")) && !exportSet.has(entry)) {
      errors.push(`${pkg.name}: src/${entry}/index.ts has no matching export in package.json`);
    }
    for (const nested of readdirSync(entryDir)) {
      if (pkg.nonSubpathDirs.includes(nested)) continue;
      const nestedDir = resolve(entryDir, nested);
      if (!statSync(nestedDir).isDirectory()) continue;
      const nestedSubpath = `${entry}/${nested}`;
      if (existsSync(resolve(nestedDir, "index.ts")) && !exportSet.has(nestedSubpath)) {
        errors.push(
          `${pkg.name}: src/${nestedSubpath}/index.ts has no matching export in package.json`,
        );
      }
    }
  }

  // 3. Export targets must exist after building
  const distDir = resolve(pkgDir, "dist");
  if (!existsSync(distDir)) {
    errors.push(`${pkg.name}: dist/ not found — run "bun run build" to validate export targets`);
    continue;
  }

  for (const subpath of exportSubpaths) {
    const importTarget = resolve(distDir, subpath, "index.js");
    const typesTarget = resolve(distDir, subpath, "index.d.ts");
    if (!existsSync(importTarget)) {
      errors.push(`${pkg.name}: missing build output dist/${subpath}/index.js`);
    }
    if (!existsSync(typesTarget)) {
      errors.push(`${pkg.name}: missing build output dist/${subpath}/index.d.ts`);
    }
  }

  // 4. Every conditional export must declare types + dual ESM/CJS conditions,
  // and each declared target must exist after a build. String-valued exports
  // (asset passthroughs such as "./styles.css") are validated as direct targets.
  for (const [key, value] of Object.entries(exports)) {
    if (typeof value === "string") {
      // Wildcard asset patterns (e.g. "./*/style.css") are validated by the
      // per-component CSS build, not by resolving a literal path here.
      if (!key.includes("*") && !value.includes("*") && !existsSync(resolve(pkgDir, value))) {
        errors.push(`${pkg.name}: export "${key}" target "${value}" does not exist`);
      }
      continue;
    }
    if (!value || typeof value !== "object") continue;

    const conditions = value as Record<string, unknown>;
    for (const condition of ["types", "import", "require"]) {
      const target = conditions[condition];
      if (typeof target !== "string") {
        errors.push(`${pkg.name}: export "${key}" is missing the "${condition}" condition`);
        continue;
      }
      if (!existsSync(resolve(pkgDir, target))) {
        errors.push(`${pkg.name}: export "${key}" ${condition} target "${target}" does not exist`);
      }
    }
  }

  // 5. Core's optional per-component CSS entries must be emitted alongside the
  // all-in-one stylesheet and base layer.
  if (pkg.name === "@punctul/core") {
    if (!existsSync(resolve(distDir, "base.css"))) {
      errors.push(`${pkg.name}: missing build output dist/base.css`);
    }
    for (const entry of readdirSync(srcDir)) {
      if (pkg.nonSubpathDirs.includes(entry)) continue;
      const entryDir = resolve(srcDir, entry);
      if (!statSync(entryDir).isDirectory()) continue;
      if (!existsSync(resolve(entryDir, `${entry}.css`))) continue;
      if (!existsSync(resolve(distDir, entry, "style.css"))) {
        errors.push(`${pkg.name}: missing per-component CSS dist/${entry}/style.css`);
      }
    }
  }
}

console.log("\n🔎 ShinUI Export Drift Check");
console.log("━".repeat(64));

if (warnings.length > 0) {
  console.log("\n⚠️  Warnings:");
  for (const message of warnings) console.log(`   - ${message}`);
}

if (errors.length > 0) {
  console.error("\n❌ Errors:");
  for (const message of errors) console.error(`   - ${message}`);
  console.error("\n❌ Export drift check failed.\n");
  process.exit(1);
}

console.log("\n✅ Package exports are in sync with source directories and build output.\n");

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import type { BuildConfig } from "bun";

export interface PackageBuildOptions {
  entry: string;
  outdir: string;
  external: readonly string[];
  naming?: string | undefined;
  define?: Record<string, string> | undefined;
}

const DEFAULT_DEFINE = {
  "process.env.NODE_ENV": JSON.stringify("production"),
};

// shortcut: identifier minification can drop declarations while keeping their
// renamed exports in barrel builds (Bun minifier bug, broken chunks surface as
// `"x" is not declared in this file`); re-enable when Bun ships a stable fix.
export const SAFE_MINIFY = {
  whitespace: true,
  syntax: true,
  identifiers: false,
} as const satisfies NonNullable<BuildConfig["minify"]>;

function assertBuildSuccess(result: Awaited<ReturnType<typeof Bun.build>>, label: string): void {
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    throw new Error(`Bun.build failed for ${label}`);
  }
}

/** Resolves the matching `dist/cjs/...` directory for an ESM `outdir` under `pkgDir/dist`. */
export function toCjsOutdir(pkgDir: string, outdir: string): string {
  const distRoot = resolve(pkgDir, "dist");
  const rel = relative(distRoot, outdir);
  return resolve(pkgDir, "dist", "cjs", rel);
}

/** Emits one ESM entry with the repository's shared build defaults. */
export async function buildEsmEntry({
  entry,
  outdir,
  external,
  naming,
  define = DEFAULT_DEFINE,
}: PackageBuildOptions): Promise<void> {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    format: "esm",
    ...(naming ? { naming } : {}),
    external: [...external],
    define,
    minify: SAFE_MINIFY,
    sourcemap: "external",
  } satisfies BuildConfig);
  assertBuildSuccess(result, entry);
}

/** Emits one CommonJS entry as `.cjs` under `type: "module"`. */
export async function buildCjsEntry({
  entry,
  outdir,
  external,
  naming = "[name].cjs",
  define = DEFAULT_DEFINE,
}: PackageBuildOptions): Promise<void> {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    format: "cjs",
    naming,
    external: [...external],
    define,
    minify: SAFE_MINIFY,
    sourcemap: "external",
  } satisfies BuildConfig);
  assertBuildSuccess(result, `${entry} (cjs)`);
}

/**
 * Prepends `"use client";\n` to a built JS bundle if not already present, and
 * shifts its sibling `.map` file's `mappings` by one line (`";"`) so debugger
 * and stack-trace line mappings stay accurate.
 */
export function prependUseClientWithSourcemap(outPath: string): void {
  const code = readFileSync(outPath, "utf-8");
  if (code.startsWith('"use client"') || code.startsWith("'use client'")) return;
  writeFileSync(outPath, `"use client";\n${code}`, "utf-8");

  const mapPath = `${outPath}.map`;
  if (!existsSync(mapPath)) return;
  const rawMap = readFileSync(mapPath, "utf-8");
  try {
    const parsed = JSON.parse(rawMap) as { mappings?: unknown };
    if (typeof parsed.mappings === "string") {
      parsed.mappings = `;${parsed.mappings}`;
      writeFileSync(mapPath, JSON.stringify(parsed), "utf-8");
    }
  } catch {
    // Ignore malformed map files
  }
}

export interface SubpathPackageBuildOptions {
  pkgDir: string;
  external: readonly string[];
  skipUnderscoreDirs?: boolean | undefined;
  extraSubpaths?: ReadonlyArray<{ entry: string; outdir: string }> | undefined;
}

/** Builds root + auto-discovered `src/<domain>/index.ts` ESM & CJS bundles for a package. */
export async function buildSubpathPackage({
  pkgDir,
  external,
  skipUnderscoreDirs = false,
  extraSubpaths = [],
}: SubpathPackageBuildOptions): Promise<number> {
  const srcDir = resolve(pkgDir, "src");
  const domains = readdirSync(srcDir).filter((dir) => {
    const fullPath = resolve(srcDir, dir);
    return (
      statSync(fullPath).isDirectory() &&
      (!skipUnderscoreDirs || !dir.startsWith("_")) &&
      readdirSync(fullPath).includes("index.ts")
    );
  });

  const subpaths = [
    { entry: resolve(srcDir, "index.ts"), outdir: resolve(pkgDir, "dist") },
    ...domains.map((domain) => ({
      entry: resolve(srcDir, domain, "index.ts"),
      outdir: resolve(pkgDir, "dist", domain),
    })),
    ...extraSubpaths,
  ];

  for (const { entry, outdir } of subpaths) {
    await buildEsmEntry({ entry, outdir, external });
    await buildCjsEntry({ entry, outdir: toCjsOutdir(pkgDir, outdir), external });
  }

  return subpaths.length;
}

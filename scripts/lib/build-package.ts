import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import type { BuildConfig } from "bun";
import { walkFiles } from "./files";

export interface PackageBuildOptions {
  entry: string;
  outdir: string;
  external: readonly string[];
  naming?: string | undefined;
  define?: Record<string, string> | undefined;
}

/**
 * Avoid Bun's identifier minifier: it can drop declarations while keeping
 * renamed export names in barrel/re-export chunks, producing modules that fail
 * to load. Whitespace/syntax minification stays enabled.
 */
export const SAFE_MINIFY = {
  whitespace: true,
  syntax: true,
  identifiers: false,
} as const;

/**
 * Always emit the production automatic JSX runtime (`react/jsx-runtime`) even
 * when `NODE_ENV` is unset during builds, while leaving runtime
 * `process.env.NODE_ENV !== "production"` dev warnings intact for consumers.
 */
export const SAFE_JSX = {
  development: false,
} as const;

// Bun 1.3.10–1.4.0 applies a package's own `package.json` "sideEffects" field
// to pure re-export entrypoints and drops their declarations (oven-sh/bun#27709,
// #40578), even with `ignoreDCEAnnotations: true`. Because Bun caches
// `package.json` at process startup, re-exec the build script in a fresh child
// process while temporarily omitting `"sideEffects"`, then restore the exact
// original manifest bytes in `finally`.
const SIDE_EFFECTS_WORKAROUND_ENV = "SHINUI_SKIP_SIDE_EFFECTS_WORKAROUND";

export function reexecWithoutSideEffectsIfNeeded(
  pkgDir: string,
  scriptPath: string,
  bunVersion: string = Bun.version,
): boolean {
  if (process.env[SIDE_EFFECTS_WORKAROUND_ENV] === "1") return false;
  if (!Bun.semver.satisfies(bunVersion, ">=1.3.10 <1.4.1")) return false;

  const manifestPath = resolve(pkgDir, "package.json");
  const original = readFileSync(manifestPath, "utf-8");
  const parsed = JSON.parse(original) as Record<string, unknown>;
  if (!("sideEffects" in parsed)) return false;

  delete parsed.sideEffects;
  writeFileSync(manifestPath, `${JSON.stringify(parsed, null, 2)}\n`, "utf-8");
  let exitCode = 0;
  try {
    const result = Bun.spawnSync([process.execPath, "run", scriptPath], {
      cwd: pkgDir,
      env: { ...process.env, [SIDE_EFFECTS_WORKAROUND_ENV]: "1" },
      stdio: ["inherit", "inherit", "inherit"],
    });
    exitCode = result.exitCode ?? 1;
  } finally {
    writeFileSync(manifestPath, original, "utf-8");
  }

  if (exitCode !== 0) {
    throw new Error(`Build subprocess failed with exit code ${exitCode} (${scriptPath})`);
  }
  return true;
}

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
  define,
}: PackageBuildOptions): Promise<void> {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    format: "esm",
    ...(naming ? { naming } : {}),
    external: [...external],
    ...(define ? { define } : {}),
    jsx: SAFE_JSX,
    minify: SAFE_MINIFY,
    sourcemap: false,
  } satisfies BuildConfig);
  assertBuildSuccess(result, entry);
}

/** Emits one CommonJS entry as `.cjs` under `type: "module"`. */
export async function buildCjsEntry({
  entry,
  outdir,
  external,
  naming = "[name].cjs",
  define,
}: PackageBuildOptions): Promise<void> {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    format: "cjs",
    naming,
    external: [...external],
    ...(define ? { define } : {}),
    jsx: SAFE_JSX,
    minify: SAFE_MINIFY,
    sourcemap: false,
  } satisfies BuildConfig);
  assertBuildSuccess(result, `${entry} (cjs)`);
}

const RELATIVE_SPECIFIER_RE = /(\b(?:from|import)\s*(?:\(\s*)?)(["'])(\.\.?\/[^"']+)\2/g;

/** Adds `.js` (or `/index.js` for directory imports) to extensionless relative specifiers. */
export function rewriteDeclarationSpecifiers(content: string, fileDir?: string): string {
  return content.replace(
    RELATIVE_SPECIFIER_RE,
    (match, prefix: string, quote: string, specifier: string) => {
      if (/\.(?:css|json)$/i.test(specifier) || extname(specifier) !== "") return match;
      if (fileDir !== undefined) {
        const target = resolve(fileDir, specifier);
        if (existsSync(target) && statSync(target).isDirectory()) {
          const base = specifier.replace(/\/$/, "");
          const hasIndex =
            existsSync(resolve(target, "index.d.ts")) || existsSync(resolve(target, "index.js"));
          return `${prefix}${quote}${hasIndex ? `${base}/index.js` : `${base}.js`}${quote}`;
        }
      }
      return `${prefix}${quote}${specifier}.js${quote}`;
    },
  );
}

/**
 * Rewrites NodeNext-incompatible extensionless relative specifiers in every
 * emitted `.d.ts` under `dir`. Idempotent and safe to rerun after tsc.
 */
export function fixDeclarationImports(dir: string): number {
  if (!existsSync(dir)) return 0;
  let changed = 0;
  for (const file of walkFiles(dir, { extensions: [".d.ts"] })) {
    const content = readFileSync(file, "utf-8");
    const next = rewriteDeclarationSpecifiers(content, dirname(file));
    if (next !== content) {
      writeFileSync(file, next, "utf-8");
      changed += 1;
    }
  }
  return changed;
}

// Root `bun run build` invokes this module after package tsc declaration emits.
if (import.meta.main) {
  const rootDir = resolve(import.meta.dirname, "..", "..");
  let changed = 0;
  for (const pkg of ["core", "primitives", "shared", "tokens", "cli"]) {
    changed += fixDeclarationImports(resolve(rootDir, "packages", pkg, "dist"));
  }
  if (changed > 0) {
    console.log(`✅ Normalized relative declaration imports in ${changed} file(s)`);
  }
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

export async function runWithConcurrency<T>(
  items: readonly T[],
  limit: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  const concurrency = Math.max(1, Math.min(limit, items.length));
  let nextIndex = 0;

  const runners = Array.from({ length: concurrency }, async () => {
    while (nextIndex < items.length) {
      const current = nextIndex;
      nextIndex += 1;
      const item = items[current];
      if (item !== undefined) await worker(item);
    }
  });

  await Promise.all(runners);
}

export interface SubpathPackageBuildOptions {
  pkgDir: string;
  external: readonly string[];
  skipUnderscoreDirs?: boolean | undefined;
  prependUseClient?: boolean | undefined;
  extraSubpaths?: ReadonlyArray<{ entry: string; outdir: string }> | undefined;
}

/** Builds root + auto-discovered `src/<domain>/index.ts` ESM & CJS bundles for a package. */
export async function buildSubpathPackage({
  pkgDir,
  external,
  skipUnderscoreDirs = false,
  prependUseClient = false,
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

  await runWithConcurrency(subpaths, 8, async ({ entry, outdir }) => {
    const cjsOutdir = toCjsOutdir(pkgDir, outdir);
    await Promise.all([
      buildEsmEntry({ entry, outdir, external }),
      buildCjsEntry({ entry, outdir: cjsOutdir, external }),
    ]);
    if (prependUseClient) {
      prependUseClientWithSourcemap(resolve(outdir, "index.js"));
      prependUseClientWithSourcemap(resolve(cjsOutdir, "index.cjs"));
    }
  });

  return subpaths.length;
}

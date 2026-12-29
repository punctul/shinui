import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";

/** Matches the module specifier of `import ... from "x"`, `export ... from "x"` and side-effect `import "x"` statements. */
export const MODULE_SPECIFIER_RE = /(\bfrom\s+|(?:^|[\s;}])import\s+)(["'])([^"']+)\2/g;

/** Returns every module specifier in a source file, in source order. */
export function collectModuleSpecifiers(content: string): string[] {
  const specs: string[] = [];
  for (const match of content.matchAll(MODULE_SPECIFIER_RE)) {
    const spec = match[3];
    if (spec) specs.push(spec);
  }
  return specs;
}

/** Resolves a relative or subpath module path to an existing `.ts`/`.tsx` source file. */
export function resolveRelativeModule(
  fromFile: string,
  specifier: string,
  options?: { excludeTests?: boolean | undefined },
): string | null {
  const base = resolve(dirname(fromFile), specifier);
  return resolveModuleFile(base, options);
}

/** Resolves a bare file/directory path (already resolved against a base dir) to a `.ts`/`.tsx` file. */
export function resolveModuleFile(
  basePath: string,
  options?: { excludeTests?: boolean | undefined },
): string | null {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    resolve(basePath, "index.ts"),
    resolve(basePath, "index.tsx"),
  ];
  for (const candidate of candidates) {
    if (!existsSync(candidate) || !statSync(candidate).isFile()) continue;
    if (
      options?.excludeTests &&
      (candidate.includes("__tests__") || candidate.includes(".test."))
    ) {
      continue;
    }
    if (candidate.endsWith(".ts") || candidate.endsWith(".tsx")) {
      return candidate;
    }
  }
  return null;
}

/** Resolves a self-package specifier (e.g. `@punctul/core/button`) against `srcDir`. */
export function resolveSelfSpecifier(
  srcDir: string,
  pkgPrefix: string,
  specifier: string,
  options?: { excludeTests?: boolean | undefined },
): string | null {
  if (!specifier.startsWith(pkgPrefix)) return null;
  const sub = specifier.slice(pkgPrefix.length);
  if (!sub) return null;
  return resolveModuleFile(resolve(srcDir, sub), options);
}

export interface ReachableFilesOptions {
  /** Root source directory (required when `followSelfPrefix` is set). */
  srcDir?: string | undefined;
  /** Package prefix such as `"@punctul/core/"` to also traverse self-package imports. */
  followSelfPrefix?: string | undefined;
  /** Reuse an existing visited set across multiple entrypoints. */
  seen?: Set<string> | undefined;
}

/** Recursively collects reachable `.ts`/`.tsx` files from `entry`. */
export function collectReachableFiles(
  entry: string,
  options: ReachableFilesOptions = {},
): Set<string> {
  const seen = options.seen ?? new Set<string>();
  if (seen.has(entry)) return seen;
  seen.add(entry);

  const content = readFileSync(entry, "utf-8");
  for (const specifier of collectModuleSpecifiers(content)) {
    let resolved: string | null = null;
    if (specifier.startsWith(".")) {
      resolved = resolveRelativeModule(entry, specifier);
    } else if (options.followSelfPrefix && options.srcDir) {
      resolved = resolveSelfSpecifier(options.srcDir, options.followSelfPrefix, specifier);
    }
    if (resolved && (!options.srcDir || resolved.startsWith(options.srcDir))) {
      collectReachableFiles(resolved, { ...options, seen });
    }
  }
  return seen;
}

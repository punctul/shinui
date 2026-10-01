import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export interface WalkOptions {
  /** Extensions to include, e.g. [".ts", ".tsx"]. Defaults to every file. */
  extensions?: readonly string[] | undefined;
  /** Directory basenames to skip at any depth. */
  skipDirs?: readonly string[] | undefined;
  /** File basenames to skip at any depth. */
  skipFiles?: readonly string[] | undefined;
  /** Skip entries whose basename starts with a dot. Default: true. */
  skipHidden?: boolean | undefined;
}

const DEFAULT_SKIP_DIRS = ["node_modules", ".next", "dist", "coverage", ".git"] as const;

/** Recursively lists files under `root` with deterministic traversal order. */
export function walkFiles(root: string, options: WalkOptions = {}): string[] {
  if (!existsSync(root)) return [];
  const { extensions, skipDirs = DEFAULT_SKIP_DIRS, skipFiles, skipHidden = true } = options;
  const out: string[] = [];

  const visit = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true }).toSorted((a, b) =>
      a.name.localeCompare(b.name),
    )) {
      if (skipHidden && entry.name.startsWith(".")) continue;
      const full = join(directory, entry.name);
      if (entry.isDirectory()) {
        if (skipDirs.includes(entry.name)) continue;
        visit(full);
        continue;
      }
      if (!entry.isFile()) continue;
      if (skipFiles?.includes(entry.name)) continue;
      if (extensions && !extensions.some((extension) => entry.name.endsWith(extension))) continue;
      if (!statSync(full).isFile()) continue;
      out.push(full);
    }
  };

  visit(root);
  return out;
}

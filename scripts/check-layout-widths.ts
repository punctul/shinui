import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";

/**
 * CI / Quality Gate: keeps max-width utilities on the semantic container scale.
 *
 * Tailwind v4's max-width scale also reads `--spacing-*`. Because the ShinUI
 * Tailwind bridge defines `--spacing-xs/sm/md/lg/xl/2xl/3xl`, the default
 * `max-w-xs/sm/...` utilities resolve to those tiny spacing values instead of
 * container widths. This check rejects:
 *   - colliding named utilities (max-w-xs/sm/md/lg/xl/2xl/3xl)
 *   - numeric utilities (max-w-360) that depend on Tailwind's --spacing base
 *   - arbitrary utilities (max-w-[360px]) that bypass the container scale
 *
 * Use `max-w-page`, `max-w-content`, `max-w-copy`, `max-w-lead`, etc.
 * The allowed set is derived from `--container-*` in packages/tokens/src/tailwind.css.
 */

const ROOT = resolve(import.meta.dir, "..");
const TAILWIND_CSS = resolve(ROOT, "packages/tokens/src/tailwind.css");
const PACKAGES_DIR = resolve(ROOT, "packages");
const DOCS_APP_DIR = resolve(ROOT, "apps/docs");

const SKIP_DIRS = [
  "node_modules",
  ".next",
  "dist",
  "coverage",
  "test-results",
  "playwright-report",
  ".turbo",
] as const;

const COLLIDING_NAMES = new Set(["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"]);
const ALLOWED_KEYWORDS = new Set(["none", "full", "min", "max", "fit", "prose"]);
const FILE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".css", ".md", ".mdx"] as const;
const MAX_WIDTH = /\bmax-w-(\[[^\]]+\]|[a-zA-Z0-9-]+)/g;

const tailwindCss = readFileSync(TAILWIND_CSS, "utf8");
const CONTAINER_NAMES = new Set(
  [...tailwindCss.matchAll(/--container-([a-z0-9-]+)\s*:/g)].map((match) => match[1] ?? ""),
);

const errors: string[] = [];
let checkedFiles = 0;
let checkedUsages = 0;

const files = [
  ...walkFiles(DOCS_APP_DIR, { extensions: FILE_EXTENSIONS, skipDirs: SKIP_DIRS }),
  ...readdirSync(PACKAGES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "tokens")
    .map((entry) => resolve(PACKAGES_DIR, entry.name, "src"))
    .flatMap((directory) =>
      walkFiles(directory, { extensions: FILE_EXTENSIONS, skipDirs: SKIP_DIRS }),
    ),
];

for (const file of files) {
  checkedFiles += 1;
  const source = readFileSync(file, "utf8");

  for (const [lineIndex, line] of source.split("\n").entries()) {
    for (const match of line.matchAll(MAX_WIDTH)) {
      const name = match[1];
      if (!name) continue;
      checkedUsages += 1;

      const location = `${relative(ROOT, file)}:${lineIndex + 1}`;

      if (name.startsWith("[")) {
        errors.push(
          `${location} — arbitrary value "${match[0]}" is not allowed; add a container token`,
        );
        continue;
      }

      if (/^\d+$/.test(name)) {
        errors.push(
          `${location} — numeric "${match[0]}" uses Tailwind's --spacing base; use a semantic container token`,
        );
        continue;
      }

      if (COLLIDING_NAMES.has(name)) {
        errors.push(
          `${location} — "${match[0]}" collides with --spacing-${name}; use a semantic container token`,
        );
        continue;
      }

      if (ALLOWED_KEYWORDS.has(name) || name.startsWith("screen-") || CONTAINER_NAMES.has(name)) {
        continue;
      }

      errors.push(
        `${location} — unknown max-width "${match[0]}"; use a token from packages/tokens/src/tailwind.css`,
      );
    }
  }
}

if (CONTAINER_NAMES.size === 0) {
  errors.push("packages/tokens/src/tailwind.css has no --container-* tokens");
}

if (errors.length > 0) {
  console.error(`check:widths failed with ${errors.length} issue(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  console.error(
    "\nUse max-w-page, max-w-shell, max-w-wide, max-w-hero, max-w-content, max-w-copy,\n" +
      "max-w-lead, or max-w-label. See docs/tokens.md.",
  );
  process.exit(1);
}

console.log(
  `check:widths — ${checkedFiles} files, ${checkedUsages} max-w usages, semantic container scale OK.`,
);

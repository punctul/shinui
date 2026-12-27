import { existsSync, readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";

/**
 * CI / Quality Gate: consumer-app dogfooding and component-first styling.
 *
 * Consumer apps (`apps/*`) must consume `@punctul/core` components and
 * `@punctul/primitives` hooks instead of re-implementing them with raw HTML,
 * ad-hoc Tailwind visual utilities, or manual browser listeners (see
 * `.agents/rules/04_styling_and_a11y.md` §3 and
 * `.agents/rules/07_reuse_existing_primitives.md` §5).
 *
 * Scanned: `app`, `components`, and `src` directories under every app.
 * Exempt:  `content` directories (demos intentionally teach raw HTML/utility recipes),
 *          generated files, and lines carrying an inline
 *          `shinui-dogfood: allow` comment (exception must be justified).
 *
 * Raw HTML / browser API rules:
 *   - `shin-button` class strings        → use `<Button />`
 *   - raw `<button` / `<dialog` elements → use `<Button />` / `<Dialog />`
 *   - raw `ul`/`ol`/`li` elements       → use `<List />` / `<ListItem />`
 *   - `overflow-x-auto` / `overflow-y-auto` → use `<ScrollArea />`
 *   - `addEventListener("scroll", …)`    → use `useScroll()`
 *   - `localStorage.` / `sessionStorage.` → use `useLocalStorage()` or the native sessionStorage API
 *   - `matchMedia(…)`                    → use `useMediaQuery()`
 *
 * Component-first styling rules (className is for layout only):
 *   - typography utilities                 → `<Text>` / `<Heading>` / `<Stat>` / `Prose`
 *   - text color utilities                 → component `color` props (icons excepted)
 *   - surface utilities                    → `<Card>` / `<Alert>` / `<Badge>` / `<IconTile>`
 *   - border / divider utilities           → `<Separator />` / a named `shin-docs-*` class
 *   - padding overrides on the Card family → `CardHeader` / `CardContent`
 */

const ROOT = resolve(import.meta.dirname, "..");
const APPS_DIR = resolve(ROOT, "apps");
const APP_SOURCE_DIRS = ["app", "components", "lib", "src"] as const;

const SKIP_DIRS = [
  "node_modules",
  ".next",
  "dist",
  "coverage",
  "test-results",
  "playwright-report",
  ".turbo",
  "e2e",
  "scripts",
  // Demo source of truth: playgrounds intentionally show raw-HTML/utility recipes.
  "content",
] as const;

const FILE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx"] as const;
const GENERATED_FILE = /generated-[a-z-]+\.tsx?$/;

/** An inline `shinui-dogfood: allow` comment suppresses the rule for this line. */
const ALLOW_TOKEN = "shinui-dogfood: allow";
/** Lines an allow-token on a preceding comment line keeps covering. */
const ALLOW_LOOKBACK = 2;

interface LineRule {
  id: string;
  pattern: RegExp;
  hint: string;
  /** Optional per-line exception (e.g. decorative icons need a color class). */
  skip?: (line: string) => boolean;
}

const RAW_RULES: LineRule[] = [
  {
    id: "raw-button-class",
    pattern: /["'`]shin-button["'`\s]/,
    hint: "render `<Button />` from `@punctul/core/button` instead of re-implementing `shin-button` classes",
  },
  {
    id: "raw-button-element",
    pattern: /<button[\s>]/,
    hint: "render `<Button />` from `@punctul/core/button` instead of a raw `<button>` element",
  },
  {
    id: "raw-dialog-element",
    pattern: /<dialog[\s>]/,
    hint: "render `<Modal />` + `<ModalContent />` from `@punctul/core/modal` instead of a raw `<dialog>` element",
  },
  {
    id: "raw-list-element",
    pattern: /<(?:ul|ol)\b/,
    hint: "render `<List />` from `@punctul/core/list` instead of a raw `<ul>`/`<ol>` element",
  },
  {
    id: "raw-list-item-element",
    pattern: /<li\b/,
    hint: "render `<ListItem />` from `@punctul/core/list` instead of a raw `<li>` element",
  },
  {
    id: "raw-scroll-container",
    pattern: /overflow-[xy]-auto/,
    hint: "wrap the scrollable region in `<ScrollArea />` from `@punctul/core/scroll-area`",
  },
  {
    id: "raw-scroll-listener",
    pattern: /addEventListener\(\s*["'`]scroll["'`]/,
    hint: "use `useScroll()` from `@punctul/primitives/sensors` instead of a manual scroll listener",
  },
  {
    id: "raw-storage",
    pattern: /\b(?:localStorage|sessionStorage)\./,
    hint: "use `useLocalStorage()` or the native sessionStorage API instead of direct storage access",
  },
  {
    id: "raw-match-media",
    pattern: /\bmatchMedia\(/,
    hint: "use `useMediaQuery()` from `@punctul/primitives/sensors` instead of a raw `matchMedia` call",
  },
];

/**
 * Decorative icon glyphs have no component `color` prop, so a single
 * `text-<intent>` class is the one sanctioned color utility.
 */
const ICON_GLYPH = /aria-hidden(?:="true"|\s*=\s*\{true\})/;

const COMPONENT_RULES: LineRule[] = [
  {
    id: "component-first-typography",
    pattern: /\b(?:text-shin-[a-z0-9]+|font-[a-z-]+|leading-shin-[a-z]+|tracking-shin-[a-z]+)\b/,
    hint: "use `<Text variant>` / `<Heading size>` / `<Stat>` / `InlineCode`, or native <strong>/<code>, instead of typography utilities",
  },
  {
    id: "component-first-color",
    pattern:
      /\btext-(?:foreground(?:-muted|-subtle)?|primary(?:-foreground)?|secondary(?:-foreground)?|accent(?:-foreground)?|success(?:-foreground)?|warning(?:-foreground)?|danger(?:-foreground)?)\b/,
    hint: "use a component `color` prop / `Text variant` instead of text color utilities (decorative icons are exempt)",
    skip: (line) => ICON_GLYPH.test(line),
  },
  {
    id: "component-first-surface",
    pattern:
      /\b(?:bg-(?:background|surface(?:-secondary)?|overlay|primary|accent|success|warning|danger)|rounded(?:-(?:xs|sm|md|lg|xl|2xl|3xl|full))?|shadow(?:-(?:xs|sm|soft|md|lg|xl))?)\b/,
    hint: "use `<Card>` / `<Alert>` / `<Badge>` / `<IconTile>` from `@punctul/core/icon-tile`, or a named `shin-docs-*` class, instead of surface utilities",
  },
  {
    id: "component-first-border",
    pattern: /(?<![a-z0-9-])(?:border(?:-[trblxy])?|divide-[xy])(?:-[a-z0-9-]+)?(?![a-z0-9-])/,
    hint: "use `<Separator />` from `@punctul/core/separator`, a component-owned border, or a named `shin-docs-*` class instead of border/divide utilities",
  },
];

/** Matches Card-family opening tags; padding is owned by the component. */
const CARD_TAG = /<(Card|CardHeader|CardContent|CardFooter)\b/g;
const CARD_PADDING = /\b(?:p|px|py|pt|pr|pb|pl)-(?:0|3xs|2xs|xs|sm|md|lg|xl|2xl|3xl)\b/;

const STRING_LITERAL = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;

function extractStrings(line: string): string[] {
  const values: string[] = [];
  for (const match of line.matchAll(STRING_LITERAL)) {
    const value = match[1] ?? match[2] ?? match[3];
    if (value) values.push(value);
  }
  return values;
}

function findTagEnd(source: string, start: number): number {
  let quote: string | null = null;
  let braces = 0;

  for (let index = start; index < source.length; index += 1) {
    const char = source[index];

    if (quote) {
      if (char === "\\") {
        index += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }

    if (char === "{") {
      braces += 1;
      continue;
    }

    if (char === "}") {
      braces = Math.max(0, braces - 1);
      continue;
    }

    if (char === ">" && braces === 0) return index + 1;
  }

  return source.length;
}

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (source[cursor] === "\n") line += 1;
  }
  return line;
}

function hasAllowToken(source: string, index: number, snippet: string): boolean {
  if (snippet.includes(ALLOW_TOKEN)) return true;

  const lineStart = source.lastIndexOf("\n", Math.max(0, index - 1)) + 1;
  const preceding = source.slice(0, lineStart).split("\n");
  return preceding
    .slice(Math.max(0, preceding.length - ALLOW_LOOKBACK))
    .some((line) => line.includes(ALLOW_TOKEN));
}

const errors: string[] = [];
let checkedFiles = 0;

const appDirectories = existsSync(APPS_DIR)
  ? readdirSync(APPS_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
      .map((entry) => resolve(APPS_DIR, entry.name))
  : [];

const scanDirectories = appDirectories.flatMap((appDirectory) =>
  APP_SOURCE_DIRS.map((sourceDirectory) => resolve(appDirectory, sourceDirectory)).filter(
    (directory) => existsSync(directory),
  ),
);

for (const directory of scanDirectories) {
  for (const file of walkFiles(directory, { extensions: FILE_EXTENSIONS, skipDirs: SKIP_DIRS })) {
    if (GENERATED_FILE.test(file)) continue;

    checkedFiles += 1;
    const source = readFileSync(file, "utf8");
    const lines = source.split("\n");
    const location = relative(ROOT, file);

    for (const [index, rawLine] of lines.entries()) {
      // Doc comments are prose, not JSX — a "<dialog>" mention in a comment is
      // not an element. Strip inline block comments so `/* note */ <button />`
      // is still scanned.
      const trimmed = rawLine.trimStart();
      if (trimmed.startsWith("//") || trimmed.startsWith("*")) {
        continue;
      }
      if (rawLine.includes(ALLOW_TOKEN)) continue;
      const line = rawLine.replace(/\/\*[\s\S]*?\*\//g, "");
      if (line.trim().length === 0) continue;

      // The allow-token also covers the following few lines so multi-line JSX
      // attributes can carry the justification on a leading comment.
      const recentlyAllowed = lines
        .slice(Math.max(0, index - ALLOW_LOOKBACK), index)
        .some((previous) => previous.includes(ALLOW_TOKEN));
      if (recentlyAllowed) continue;

      for (const rule of RAW_RULES) {
        if (rule.pattern.test(line)) {
          errors.push(
            `${location}:${index + 1} — ${rule.id}: ${rule.hint} (or justify with "// ${ALLOW_TOKEN} …")`,
          );
        }
      }

      const classStrings = extractStrings(line);
      for (const rule of COMPONENT_RULES) {
        if (rule.skip?.(line)) continue;
        if (classStrings.some((value) => rule.pattern.test(value))) {
          errors.push(
            `${location}:${index + 1} — ${rule.id}: ${rule.hint} (or justify with "// ${ALLOW_TOKEN} …")`,
          );
        }
      }
    }

    // Padding on the Card family is a component-owned concern; scan the whole
    // opening tag so multi-line className attributes are caught as well.
    for (const match of source.matchAll(CARD_TAG)) {
      const start = match.index ?? 0;
      const end = findTagEnd(source, start);
      const tag = source.slice(start, end);
      if (!tag.includes("className") || !CARD_PADDING.test(tag)) continue;
      if (hasAllowToken(source, start, tag)) continue;

      errors.push(
        `${location}:${lineAt(source, start)} — component-first-card-padding: use \`CardHeader\` / \`CardContent\` or \`density\` instead of padding utilities on the Card family (or justify with "// ${ALLOW_TOKEN} …")`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error(`check:dogfood failed with ${errors.length} issue(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  console.error(
    "\nConsumer apps must dogfood ShinUI and use components instead of ad-hoc visual\n" +
      "Tailwind classes. See `.agents/rules/04_styling_and_a11y.md` §3 and\n" +
      "`.agents/rules/07_reuse_existing_primitives.md` §5.",
  );
  process.exit(1);
}

console.log(
  `check:dogfood — ${checkedFiles} files across ${scanDirectories.length} source roots, consumer apps dogfood ShinUI components OK.`,
);

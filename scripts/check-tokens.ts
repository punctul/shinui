import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import {
  SHIN_CHART_COLORS,
  SHIN_COLOR_TOKENS,
  SHIN_CONTAINERS,
  SHIN_DURATIONS,
  SHIN_EASINGS,
  SHIN_ELEVATIONS,
  SHIN_FONT_WEIGHTS,
  SHIN_ICONS,
  SHIN_LINE_HEIGHTS,
  SHIN_MOTIONS,
  SHIN_RADII,
  SHIN_SHADOWS,
  SHIN_SPACES,
  SHIN_TABLE_ROW_HEIGHTS,
  SHIN_TEXT_SIZES,
  SHIN_TRACKINGS,
  SHIN_Z_INDEX,
} from "../packages/tokens/src/index";
import { walkFiles } from "./lib/files";

/**
 * CI / Quality Gate: keeps the token sources in sync.
 *
 * - Every TS map points at a variable defined in tokens.css.
 * - Every defined variable uses a known domain prefix.
 * - Every Tailwind @theme mapping points at an existing token.
 * - Every semantic container has a Tailwind `--container-*` mapping.
 * - Spacing and container names never collide (the max-w-* trap).
 */

const ROOT = resolve(import.meta.dirname, "..");
const TOKENS_CSS = resolve(ROOT, "packages/tokens/src/tokens.css");
const TAILWIND_CSS = resolve(ROOT, "packages/tokens/src/tailwind.css");
const PACKAGES_DIR = resolve(ROOT, "packages");
const DOCS_APP_DIR = resolve(ROOT, "apps/docs");

const tokensCss = readFileSync(TOKENS_CSS, "utf8");
const tailwindCss = readFileSync(TAILWIND_CSS, "utf8");

const DEFINITIONS = new Set(
  [...tokensCss.matchAll(/(--shin-[a-z0-9-]+)\s*:/g)].map((match) => match[1] ?? ""),
);

const ALLOWED_DOMAINS = new Set([
  "accent",
  "animation",
  "backdrop",
  "bg",
  "border",
  "c",
  "calendar",
  "card",
  "chart",
  "chip",
  "choice",
  "container",
  "control",
  "danger",
  "disabled",
  "dropzone",
  "duration",
  "ease",
  "elevation",
  "fg",
  "focus",
  "font",
  "form",
  "icon",
  "info",
  "inverse",
  "kbd",
  "leading",
  "list",
  "motion",
  "navbar",
  "overlay",
  "panel",
  "popover",
  "primary",
  "radius",
  "ring",
  "secondary",
  "selection",
  "shadow",
  "slider",
  "space",
  "success",
  "surface",
  "switch",
  "syntax",
  "tab",
  "table",
  "text",
  "timeline",
  "touch",
  "tracking",
  "transition",
  "trend",
  "warning",
  "weight",
  "z",
]);

const errors: string[] = [];

function fail(message: string): void {
  errors.push(message);
}

function assertVar(value: string, context: string): void {
  for (const match of value.matchAll(/var\((--shin-[a-z0-9-]+)\)/g)) {
    const name = match[1];
    if (name && !DEFINITIONS.has(name)) {
      fail(`${context} references undefined ${name}`);
    }
  }
}

function assertScale(label: string, map: Record<string, string | number>, prefix: string): void {
  for (const [key, value] of Object.entries(map)) {
    if (!DEFINITIONS.has(`--${prefix}-${key}`)) {
      fail(`${label} key "${key}" has no --${prefix}-${key} in tokens.css`);
    }
    if (typeof value === "string") assertVar(value, `${label}.${key}`);
  }
}

for (const name of DEFINITIONS) {
  const domain = name.replace("--shin-", "").split("-")[0];
  if (!domain || !ALLOWED_DOMAINS.has(domain)) {
    fail(`${name} uses an unknown domain prefix; add it to ALLOWED_DOMAINS or rename it`);
  }
}

assertScale("SHIN_SPACES", SHIN_SPACES, "shin-space");
assertScale("SHIN_CONTAINERS", SHIN_CONTAINERS, "shin-container");
assertScale("SHIN_TEXT_SIZES", SHIN_TEXT_SIZES, "shin-text");
assertScale("SHIN_LINE_HEIGHTS", SHIN_LINE_HEIGHTS, "shin-leading");
assertScale("SHIN_TRACKINGS", SHIN_TRACKINGS, "shin-tracking");
assertScale("SHIN_FONT_WEIGHTS", SHIN_FONT_WEIGHTS, "shin-weight");
assertScale("SHIN_RADII", SHIN_RADII, "shin-radius");
assertScale("SHIN_ICONS", SHIN_ICONS, "shin-icon");
assertScale("SHIN_ELEVATIONS", SHIN_ELEVATIONS, "shin-elevation");
assertScale("SHIN_SHADOWS", SHIN_SHADOWS, "shin-shadow");
assertScale("SHIN_Z_INDEX", SHIN_Z_INDEX, "shin-z");
assertScale("SHIN_DURATIONS", SHIN_DURATIONS, "shin-duration");
assertScale("SHIN_EASINGS", SHIN_EASINGS, "shin-ease");
assertScale("SHIN_MOTIONS", SHIN_MOTIONS, "shin-motion");
for (const value of Object.values(SHIN_COLOR_TOKENS)) assertVar(value, "SHIN_COLOR_TOKENS");
for (const color of SHIN_CHART_COLORS) assertVar(color, "SHIN_CHART_COLORS");

/* Reverse parity: every semantic color variable in tokens.css must be reachable
   from SHIN_COLOR_TOKENS (so resolveColor() never falls back to a raw token name). */
const COLOR_TOKEN_SCOPE =
  /^--shin-(?:bg|surface(?:-secondary|-elevated|-hover|-selected)?|overlay|inverse-(?:surface|fg)|selection-(?:bg|fg)|fg|fg-muted|fg-subtle|border|border-subtle|border-hover|border-control|kbd-edge|ring|primary(?:-fg|-hover|-active|-subtle)?|secondary(?:-fg|-hover)?|accent(?:-fg)?|info(?:-fg)?|success(?:-fg|-text)?|warning(?:-fg|-text|-mark)?|danger(?:-fg|-text)?|chart-(?:[1-8]|seq-[1-5]|div-[1-5])|chart-cell-outline|syntax-[a-z]+|trend-(?:up|down)|backdrop)$/;
const MAPPED_COLOR_VARS = new Set(
  Object.values(SHIN_COLOR_TOKENS)
    .map((value) => /var\((--shin-[a-z0-9-]+)\)/.exec(value)?.[1])
    .filter((name): name is string => Boolean(name)),
);

for (const name of DEFINITIONS) {
  if (COLOR_TOKEN_SCOPE.test(name) && !MAPPED_COLOR_VARS.has(name)) {
    fail(`${name} is a semantic color token missing from SHIN_COLOR_TOKENS`);
  }
}

/* Table row heights in JS (DataTable virtualization) must match the density tokens. */
function toPx(value: string): number | null {
  const match = /^(\d*\.?\d+)(px|rem)$/.exec(value.trim());
  if (!match) return null;
  const num = Number(match[1]);
  return match[2] === "rem" ? num * 16 : num;
}

for (const [density, expectedPx] of Object.entries(SHIN_TABLE_ROW_HEIGHTS)) {
  const block = tokensCss.match(
    new RegExp(`\\[data-density="${density}"\\]\\s*\\{([\\s\\S]*?)\\}`),
  );
  const raw = block?.[1]?.match(/--shin-table-cell-height\s*:\s*([^;]+);/)?.[1];
  const actualPx = raw ? toPx(raw) : null;
  if (actualPx === null) {
    fail(`--shin-table-cell-height is missing or non-numeric in [data-density="${density}"]`);
  } else if (actualPx !== expectedPx) {
    fail(
      `SHIN_TABLE_ROW_HEIGHTS.${density} (${expectedPx}px) != --shin-table-cell-height (${actualPx}px in ${density})`,
    );
  }
}

for (const name of Object.keys(SHIN_SPACES)) {
  if (Object.hasOwn(SHIN_CONTAINERS, name)) {
    fail(`container "${name}" collides with a spacing token; max-w-${name} would be ambiguous`);
  }
}

const themeMappings = [...tailwindCss.matchAll(/--([a-z0-9-]+)\s*:\s*var\((--shin-[a-z0-9-]+)\)/g)];

for (const match of themeMappings) {
  const token = match[2];
  if (token && !DEFINITIONS.has(token)) {
    fail(`tailwind.css mapping --${match[1]} references undefined ${token}`);
  }
}

const tailwindContainers = new Set(
  [...tailwindCss.matchAll(/--container-([a-z0-9-]+)\s*:/g)].map((match) => match[1] ?? ""),
);

for (const name of Object.keys(SHIN_CONTAINERS)) {
  if (!tailwindContainers.has(name)) {
    fail(`SHIN_CONTAINERS.${name} has no --container-${name} mapping in tailwind.css`);
  }
}

const RAW_VALUE_ALLOW = /^(?:var|calc|clamp)\(/;
/** `max()`/`min()` may only choose between tokens, so a raw literal inside still fails. */
const TOKEN_COMPARISON_ALLOW =
  /^(?:max|min)\(\s*var\(--shin-[\w-]+\)(?:\s*,\s*var\(--shin-[\w-]+\))+\s*\)$/;
const KEYWORD_ALLOW = /^(?:inherit|initial|unset|revert|normal|auto|none)$/;
const RELATIVE_SIZE_ALLOW = /^[0-9.]+(?:em|%)$/;
const FONT_WEIGHT_KEYWORD_ALLOW = /^(?:normal|bold|bolder|lighter)$/;
const TYPOGRAPHY_PROPERTY =
  /^\s*(font-size|line-height|letter-spacing|font-weight|z-index)\s*:\s*(.+?)\s*;/;

const cssFiles = readdirSync(PACKAGES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "tokens")
  .map((entry) => resolve(PACKAGES_DIR, entry.name, "src"))
  .flatMap((directory) => walkFiles(directory, { extensions: [".css"] }));

for (const file of cssFiles) {
  for (const [index, line] of readFileSync(file, "utf8").split("\n").entries()) {
    const match = line.match(TYPOGRAPHY_PROPERTY);
    if (!match) continue;

    const property = match[1];
    const value = (match[2] ?? "").replace(/\/\*[\s\S]*?\*\//g, "").trim();
    if (!property || !value) continue;

    const allowed =
      RAW_VALUE_ALLOW.test(value) ||
      TOKEN_COMPARISON_ALLOW.test(value) ||
      KEYWORD_ALLOW.test(value) ||
      (property === "font-size" && RELATIVE_SIZE_ALLOW.test(value)) ||
      (property === "font-weight" && FONT_WEIGHT_KEYWORD_ALLOW.test(value));

    if (!allowed) {
      fail(
        `${relative(ROOT, file)}:${index + 1} — raw ${property}: ${value}; use the ShinUI token scale`,
      );
    }
  }
}

const DOCS_TAILWIND_RULES = [
  {
    pattern: /\btext-(?:2xs|xs|sm|base|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b/,
    hint: "default typography utility; use text-shin-* (e.g. text-shin-md)",
  },
  {
    pattern: /\bleading-(?:none|tight|snug|normal|relaxed|loose)\b/,
    hint: "default typography utility; use leading-shin-* (e.g. leading-shin-loose)",
  },
  {
    pattern: /\btracking-(?:tighter|tight|normal|wide|wider|widest)\b/,
    hint: "default typography utility; use tracking-shin-* (e.g. tracking-shin-wider)",
  },
  {
    pattern: /\btext-\[(?:0\.|[0-9]+(?:\.[0-9]+)?(?:rem|px|em))\]/,
    hint: "arbitrary font-size utility; use text-shin-* token scale",
  },
  {
    pattern: /\bleading-\[[^\]]+\]/,
    hint: "arbitrary line-height utility; use leading-shin-* token scale",
  },
  {
    pattern: /\btracking-\[[^\]]+\]/,
    hint: "arbitrary letter-spacing utility; use tracking-shin-* token scale",
  },
  {
    pattern: /\brounded-\[length:var\(--shin-radius-[^\]]+\)\]/,
    hint: "arbitrary radius token wrapper; use rounded-xs|sm|md|lg|full from @theme",
  },
  {
    pattern: /\bborder-(?:\(--shin-border[^)]*\)|\[color:var\(--shin-border[^\]]+\)\])/,
    hint: "arbitrary border token wrapper; use border-border or border-border-subtle from @theme",
  },
  {
    pattern: /\brounded-(?:xl|2xl|3xl)\b/,
    hint: "non-token border-radius utility; use rounded-xs|sm|md|lg|full",
  },
  {
    pattern: /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap)-(?:4xl|5xl|6xl)\b/,
    hint: "undefined spacing token; ShinUI spacing scale ends at 3xl",
  },
] as const;

for (const file of walkFiles(DOCS_APP_DIR, {
  extensions: [".ts", ".tsx", ".md", ".mdx"],
  skipFiles: ["registry.ts", "generated-playgrounds.ts"],
})) {
  for (const [index, line] of readFileSync(file, "utf8").split("\n").entries()) {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      continue;
    }
    for (const rule of DOCS_TAILWIND_RULES) {
      if (rule.pattern.test(line)) {
        fail(`${relative(ROOT, file)}:${index + 1} — ${rule.hint}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`check:tokens failed with ${errors.length} issue(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  process.exit(1);
}

console.log(
  `check:tokens — ${DEFINITIONS.size} definitions, ${themeMappings.length} Tailwind mappings, all TS scales OK.`,
);

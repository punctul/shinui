import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { SHIN_INTENT_COLORS } from "@punctul/tokens";
import { escapeRegExp } from "./lib/css";
import { walkFiles } from "./lib/files";

/**
 * CI / Quality Gate: Enforces the Intent Channel color architecture across ShinUI.
 *
 * 1. Verifies all SHIN_INTENT_COLORS have corresponding `:where([data-color="..."])` in tokens.css.
 * 2. Verifies non-chart UI components that declare a `color` prop have matching `[data-color]` CSS selectors.
 * 3. Ensures component stylesheets do NOT declare redundant per-color selectors for intent tokens
 *    (e.g. `[data-color="warning"]`), which must be resolved globally via tokens.css and var(--shin-c).
 *    An intentional override opts in with a `color-contract-allow` comment on/above the selector.
 */

const ROOT_DIR = resolve(import.meta.dirname, "..");
const TOKENS_CSS_PATH = resolve(ROOT_DIR, "packages/tokens/src/tokens.css");
const CORE_SRC_DIR = resolve(ROOT_DIR, "packages/core/src");

const violations: string[] = [];
const INTENT_SET: ReadonlySet<string> = new Set(SHIN_INTENT_COLORS);

// 1. Verify tokens.css covers all intent colors
const tokensCss = readFileSync(TOKENS_CSS_PATH, "utf-8");

for (const token of SHIN_INTENT_COLORS) {
  const pattern = new RegExp(`\\[data-color=["']${token}["']\\]`);
  if (!pattern.test(tokensCss)) {
    violations.push(`tokens.css is missing :where([data-color="${token}"]) mapping.`);
  }
}

// Verify @property declarations
if (!tokensCss.includes("@property --shin-c")) {
  violations.push("tokens.css is missing `@property --shin-c` registration.");
}
if (!tokensCss.includes("@property --shin-c-fg")) {
  violations.push("tokens.css is missing `@property --shin-c-fg` registration.");
}

// 2. Component stylesheets that must connect to the Intent Channel
const COMPONENT_CSS_CONTRACTS: Array<{
  name: string;
  cssPath: string;
  selector: string;
}> = [
  // Components that compose <Button> (Pagination, CopyButton, toast actions, menu
  // triggers, calendar controls) inherit the Intent Channel from Button and are
  // intentionally absent from this list.
  {
    name: "Button",
    cssPath: "packages/core/src/button/button.css",
    selector: ".shin-button[data-color]",
  },
  {
    name: "Badge",
    cssPath: "packages/core/src/badge/badge.css",
    selector: ".shin-badge[data-color]",
  },
  {
    name: "IconTile",
    cssPath: "packages/core/src/icon-tile/icon-tile.css",
    selector: ".shin-icon-tile[data-color]",
  },
  {
    name: "Alert",
    cssPath: "packages/core/src/alert/alert.css",
    selector: ".shin-alert[data-color]",
  },
  {
    name: "Avatar",
    cssPath: "packages/core/src/avatar/avatar.css",
    selector: ".shin-avatar[data-color]",
  },
  {
    name: "Kbd",
    cssPath: "packages/core/src/kbd/kbd.css",
    selector: ".shin-kbd[data-color]",
  },
  {
    name: "Tabs",
    cssPath: "packages/core/src/tabs/tabs.css",
    selector: ".shin-tabs[data-color]",
  },
  {
    name: "RadioGroup",
    cssPath: "packages/core/src/radio-group/radio-group.css",
    selector: ".shin-radio-group[data-color]",
  },
  {
    name: "Stat",
    cssPath: "packages/core/src/stat/stat.css",
    selector: ".shin-stat",
  },
  {
    name: "StatusIndicator",
    cssPath: "packages/core/src/status-indicator/status-indicator.css",
    selector: ".shin-status-indicator[data-color]",
  },
  {
    name: "Slider",
    cssPath: "packages/core/src/slider/slider.css",
    selector: ".shin-slider-container[data-color]",
  },
  {
    name: "Switch",
    cssPath: "packages/core/src/switch/switch.css",
    selector: ".shin-switch[data-color]",
  },
  {
    name: "Checkbox",
    cssPath: "packages/core/src/checkbox/checkbox.css",
    selector: ".shin-checkbox-container[data-color]",
  },
  {
    name: "Progress",
    cssPath: "packages/core/src/progress/progress.css",
    selector: ".shin-progress-container[data-color]",
  },
  {
    name: "Typography",
    cssPath: "packages/core/src/typography/typography.css",
    selector: ".shin-text[data-color]",
  },
];

for (const { name, cssPath, selector } of COMPONENT_CSS_CONTRACTS) {
  const fullPath = resolve(ROOT_DIR, cssPath);
  try {
    const cssContent = readFileSync(fullPath, "utf-8");
    // Match the selector as a whole token (not a substring inside a longer class/comment).
    if (!new RegExp(`${escapeRegExp(selector)}(?![\\w-])`).test(cssContent)) {
      violations.push(`${name} (${cssPath}) does not contain required selector '${selector}'.`);
    }

    // Verify it connects to var(--shin-c) or one of its channel variants (not --shin-control-* etc.)
    if (
      !/var\(--shin-c(?:-fg|-soft|-hover|-soft-hover|-outline|-tint|-ink)?(?=[,)\s])/.test(
        cssContent,
      )
    ) {
      violations.push(
        `${name} (${cssPath}) does not reference Intent Channel variable var(--shin-c).`,
      );
    }
  } catch (err) {
    violations.push(`Failed to read stylesheet for ${name} at ${cssPath}: ${String(err)}`);
  }
}

const ALLOW_MARKER = "color-contract-allow";
const RAW_INTENT_TEXT = /(?<![\w-])color:\s*var\(--shin-(danger|success|warning)\)/;

for (const file of walkFiles(CORE_SRC_DIR, { extensions: [".css"] })) {
  const lines = readFileSync(file, "utf-8").split("\n");
  lines.forEach((line, index) => {
    const context = lines.slice(Math.max(0, index - 3), index + 1).join("\n");
    if (context.includes(ALLOW_MARKER)) return;
    const rawText = RAW_INTENT_TEXT.exec(line);
    if (rawText?.[1]) {
      violations.push(
        `${relative(ROOT_DIR, file)}:${index + 1}  color: var(--shin-${rawText[1]}) fails AA text contrast on light surfaces; use var(--shin-${rawText[1]}-text) (or \`${ALLOW_MARKER}\` for non-text graphics).`,
      );
    }
    for (const match of line.matchAll(/\[data-color=["']([^"']+)["']\]/g)) {
      const value = match[1];
      if (value === undefined || value === "custom" || !INTENT_SET.has(value)) continue;
      violations.push(
        `${relative(ROOT_DIR, file)}:${index + 1}  [data-color="${value}"] → intent colors must resolve globally via tokens.css (var(--shin-c)); add a \`${ALLOW_MARKER}\` comment if the override is intentional.`,
      );
    }
  });
}

if (violations.length > 0) {
  console.error(`✖ Found ${violations.length} Intent Channel contract violation(s):\n`);
  for (const v of violations) console.error(`  • ${v}`);
  process.exit(1);
}

console.log(
  `✔ Intent Channel Contract Verified: All ${COMPONENT_CSS_CONTRACTS.length} components and ${SHIN_INTENT_COLORS.length} tokens adhere to the unified color architecture.`,
);

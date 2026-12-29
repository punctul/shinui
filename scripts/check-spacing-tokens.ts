import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { scanCssBlocks, stripComments } from "./lib/css";
import { walkFiles } from "./lib/files";

/**
 * Enforces the spacing scale (`--shin-space-*`) and density tokens in component stylesheets.
 *
 * 1. Fails when a spacing property (padding / margin / inset / gap) contains a literal
 *    length >= 2px that is not an allowed `/* optical *\/` exception (only sub-2px nudges
 *    or `em`-relative optical values). Geometry properties are checked inside density blocks.
 * 2. Parses CSS blocks (multi-line selectors included) and fails when any `[data-density]`
 *    block contains a literal in a geometry property or custom-property declaration —
 *    density metrics must live in the Tier-2 tokens in tokens.css. A component stylesheet
 *    may declare literals only for the tokens it owns (see `OWNED_TOKENS`), and must then
 *    declare the same set in all three tiers.
 * 3. Fails when a spacing/density token is referenced with a fallback (`var(--token, ...)`) —
 *    tokens are always defined and fallbacks silently break density scaling.
 */

const ROOT_DIR = resolve(import.meta.dirname, "..");
const TARGET_DIRS = ["packages/core/src"];
const TOKENS_CSS = resolve(ROOT_DIR, "packages/tokens/src/tokens.css");

/** Density tokens read by a single component live next to it instead of in tokens.css. */
const OWNED_TOKENS: Readonly<Record<string, string>> = {
  "calendar/calendar.css": "calendar-",
  "card/card.css": "card-title-",
  "dropzone/dropzone.css": "dropzone-",
  "form/form.css": "form-",
  "slider/slider.css": "slider-",
  "switch/switch.css": "switch-",
  "tabs/tabs.css": "tab-",
  "timeline/timeline.css": "timeline-",
};
const DENSITY_TIERS = ["compact", "default", "ultra"] as const;

interface Declaration {
  property: string;
  value: string;
  line: number;
  inDensity: boolean;
  selectors: readonly string[];
  rawLine: string;
}

const declaredNames = (file: string): string[] =>
  [...readFileSync(file, "utf-8").matchAll(/--shin-([a-z0-9-]+)\s*:/g)].map(
    (match) => match[1] ?? "",
  );
// Component stylesheets also declare private variables (--shin-switch-color), so only the
// names a tier block declares count as tokens there.
const ownedNames = Object.entries(OWNED_TOKENS).flatMap(([file, prefix]) => {
  const css = readFileSync(resolve(ROOT_DIR, "packages/core/src", file), "utf-8");
  return [...css.matchAll(/\[data-density="default"\]\s*\{([^}]*)\}/g)].flatMap((block) =>
    [...(block[1] ?? "").matchAll(/--shin-([a-z0-9-]+)\s*:/g)]
      .map((match) => match[1] ?? "")
      .filter((name) => name.startsWith(prefix)),
  );
});
const spacingDensityTokens = new Set(
  [...declaredNames(TOKENS_CSS), ...ownedNames].filter((name) =>
    /^(space-|container-|control-|table-cell-|form-gap$|surface-padding$|panel-padding$|list-item-|chip-|tab-|switch-|card-title-font-size$|calendar-|touch-target$|choice-|slider-|dropzone-|timeline-marker-size$)/.test(
      name,
    ),
  ),
);

const SPACING_PROPERTY = /^(?:padding|margin|inset)(?:-[a-z-]+)?$|^(?:row-gap|column-gap|gap)$/;
const GEOMETRY_PROPERTY = /^(?:(?:min-|max-)?(?:width|height|inline-size|block-size))$/;
const LENGTH_LITERAL = /(?<![\w.-])-?(\d*\.?\d+)(rem|em|px)\b/g;
const TOKEN_FALLBACK = /var\(\s*--shin-([a-z0-9-]+)\s*,/g;
const ROOT_FONT_SIZE_PX = 16;
const MIN_ENFORCED_PX = 2;

const toPx = (value: number, unit: string): number =>
  unit === "px" ? value : value * ROOT_FONT_SIZE_PX;

function parseDeclarations(text: string): Declaration[] {
  const lines = text.split("\n");
  const declarations: Declaration[] = [];

  scanCssBlocks(text, {
    onDeclaration({ property, value, line, selectors }) {
      declarations.push({
        property,
        value,
        line,
        inDensity: selectors.some((selector) => selector.includes("[data-density")),
        selectors,
        rawLine: lines[line - 1] ?? "",
      });
    },
  });

  return declarations;
}

const violations: string[] = [];
let checkedFiles = 0;

function literalsIn(value: string): Array<{ literal: string; px: number; unit: string }> {
  return [...value.matchAll(LENGTH_LITERAL)].map((match) => {
    const num = Number(match[1] ?? "0");
    const unit = match[2] ?? "px";
    return { literal: match[0], px: toPx(num, unit), unit };
  });
}

for (const targetDir of TARGET_DIRS) {
  for (const file of walkFiles(resolve(ROOT_DIR, targetDir), { extensions: [".css"] })) {
    checkedFiles++;
    const relativePath = relative(ROOT_DIR, file).replaceAll("\\", "/");
    const declarations = parseDeclarations(readFileSync(file, "utf-8"));

    const ownedPrefix = Object.entries(OWNED_TOKENS).find(([suffix]) =>
      relativePath.endsWith(`/src/${suffix}`),
    )?.[1];
    const isOwned = (property: string): boolean =>
      ownedPrefix !== undefined && property.startsWith(`--shin-${ownedPrefix}`);

    if (ownedPrefix !== undefined) {
      const byTier = DENSITY_TIERS.map((tier) =>
        declarations
          .filter((d) => isOwned(d.property))
          .filter((d) => d.selectors.some((s) => s.includes(`[data-density="${tier}"]`)))
          .map((d) => d.property)
          .toSorted()
          .join(", "),
      );
      if (byTier[0] === "" || new Set(byTier).size !== 1) {
        violations.push(
          `${relativePath}  owned --shin-${ownedPrefix}* tokens must be declared identically in ${DENSITY_TIERS.join("/")}`,
        );
      }
    }

    for (const { property, value, line, inDensity, rawLine } of declarations) {
      const fallbackMatch = [...value.matchAll(TOKEN_FALLBACK)].find((match) =>
        spacingDensityTokens.has(match[1] ?? ""),
      );
      if (fallbackMatch) {
        violations.push(
          `${relativePath}:${line}  var(--shin-${fallbackMatch[1]}, …) → token fallbacks are forbidden; tokens are always defined`,
        );
      }

      const isSpacing = SPACING_PROPERTY.test(property);
      const isDensityCustomProperty = inDensity && property.startsWith("--");
      const isDensityGeometry = inDensity && GEOMETRY_PROPERTY.test(property);
      if (!isSpacing && !isDensityCustomProperty && !isDensityGeometry) continue;

      const literals = literalsIn(value);
      if (literals.length === 0) continue;
      if (isDensityCustomProperty && isOwned(property)) continue;

      if (isDensityCustomProperty) {
        violations.push(
          `${relativePath}:${line}  ${property}: ${literals[0]?.literal} → [data-density] custom properties must use tokens from tokens.css`,
        );
        continue;
      }

      const hasOptical = /\boptical\b/.test(rawLine);
      const offending = literals.filter((literal) => literal.px >= MIN_ENFORCED_PX);
      if (offending.length === 0) continue;

      if (hasOptical && offending.every((literal) => literal.unit === "em")) continue;

      const reason = isDensityGeometry
        ? "[data-density] geometry must use Tier-2 density tokens"
        : "use var(--shin-space-*) or a semantic density token";
      violations.push(
        `${relativePath}:${line}  ${property}: ${offending[0]?.literal} → ${reason}${
          hasOptical ? " (optical comment only allows sub-2px or em-relative values)" : ""
        }`,
      );
    }
  }
}

const coreSourceTexts: string[] = [];
const coreTypeScriptTexts: string[] = [];
for (const dir of ["packages/core/src", "packages/primitives/src", "packages/tokens/src"]) {
  for (const file of walkFiles(resolve(ROOT_DIR, dir), {
    extensions: [".ts", ".tsx", ".css"],
    skipDirs: ["__tests__"],
  })) {
    const text = readFileSync(file, "utf-8");
    coreSourceTexts.push(text);
    if (file.endsWith(".ts") || file.endsWith(".tsx")) coreTypeScriptTexts.push(text);
  }
}
const coreSource = coreSourceTexts.join("\n");
const coreTypeScript = coreTypeScriptTexts.join("\n");

// 4. Component-local custom properties must be read somewhere; dead
//    declarations drift silently when a component stops consuming them.
for (const targetDir of TARGET_DIRS) {
  for (const file of walkFiles(resolve(ROOT_DIR, targetDir), { extensions: [".css"] })) {
    const relativePath = relative(ROOT_DIR, file).replaceAll("\\", "/");
    for (const { property, line } of parseDeclarations(readFileSync(file, "utf-8"))) {
      if (!property.startsWith("--shin-")) continue;
      const read = new RegExp(`var\\(\\s*${property}(?![a-z0-9-])`);
      if (!read.test(coreSource)) {
        violations.push(
          `${relativePath}:${line}  ${property} is declared but never read via var() → remove it or wire it into a rule`,
        );
      }
    }
  }
}

// 5. Every data-* attribute selector must be emitted somewhere in core or
//    primitives TypeScript; otherwise the styled state is dead (or a missing set).
for (const targetDir of TARGET_DIRS) {
  for (const file of walkFiles(resolve(ROOT_DIR, targetDir), { extensions: [".css"] })) {
    const relativePath = relative(ROOT_DIR, file).replaceAll("\\", "/");
    const cssText = readFileSync(file, "utf-8");
    const strippedCss = stripComments(cssText, { lineComments: false, preserveLines: true });
    for (const match of strippedCss.matchAll(/\[(data-[a-z0-9-]+)/g)) {
      const attr = match[1];
      if (!attr) continue;
      if (!new RegExp(`(?<![a-z0-9-])${attr}(?![a-z0-9-])`).test(coreTypeScript)) {
        const line = cssText.slice(0, match.index ?? 0).split("\n").length;
        violations.push(
          `${relativePath}:${line}  [${attr}] selector has no matching data attribute in core/primitives source`,
        );
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`✖ Found ${violations.length} spacing/density token violation(s):\n`);
  for (const violation of violations) console.error(`  ${violation}`);
  console.error(
    "\nUse the t-shirt scale (--shin-space-3xs … 3xl) or density tokens. For intentional optical nudges, use sub-2px values or em-relative lengths with an `/* optical */` comment.",
  );
  process.exit(1);
}

console.log(
  `✔ Spacing & density tokens verified across ${checkedFiles} component stylesheets (no literal or fallback escapes).`,
);

import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { walkFiles } from "./lib/files";

/**
 * Enforces the t-shirt spacing scale (`--shin-space-*`) in component stylesheets.
 *
 * 1. Fails when a spacing property (padding / margin / inset / gap) contains a literal
 *    length >= 2px that is not annotated with an `optical` comment.
 * 2. Fails when a `[data-density="..."]` rule block contains any spacing/geometry
 *    literal >= 2px — density metrics must live in the Tier-2 tokens (tokens.css),
 *    not in per-component overrides. Components not yet migrated are listed in
 *    PENDING_DENSITY_MIGRATION below.
 * See docs/css-naming.md (Spacing).
 */

const ROOT_DIR = resolve(import.meta.dirname, "..");
const TARGET_DIRS = ["packages/core/src"];

/** Components whose per-[data-density] literals predate the Tier-2 token migration. */
const PENDING_DENSITY_MIGRATION = new Set([
  "checkbox",
  "radio-group",
  "calendar",
  "slider",
  "codeblock",
  "command",
  "combobox",
  "dropzone",
  "pagination",
  "progress",
]);

const SPACING_PROPERTY =
  /^\s*((?:padding|margin|inset)(?:-[a-z-]+)?|gap|row-gap|column-gap)\s*:\s*([^;]+);(.*)$/;
const GEOMETRY_PROPERTY = /^\s*((?:min-|max-)?(?:height|width))\s*:\s*([^;]+);(.*)$/;
const LENGTH_LITERAL = /(?<![\w.-])-?(\d*\.?\d+)(rem|em|px)\b/g;
const ROOT_FONT_SIZE_PX = 16;
const MIN_ENFORCED_PX = 2;

function toPx(value: number, unit: string): number {
  return unit === "px" ? value : value * ROOT_FONT_SIZE_PX;
}

const violations: string[] = [];

for (const targetDir of TARGET_DIRS) {
  for (const file of walkFiles(resolve(ROOT_DIR, targetDir), { extensions: [".css"] })) {
    const lines = readFileSync(file, "utf-8").split("\n");
    let inDensityBlock = false;

    lines.forEach((line, index) => {
      if (line.includes("{") && line.includes("[data-density")) inDensityBlock = true;
      if (inDensityBlock && line.trim().startsWith("}")) inDensityBlock = false;

      const match = line.match(SPACING_PROPERTY);
      const geometryMatch = inDensityBlock ? line.match(GEOMETRY_PROPERTY) : null;
      const hit = match ?? geometryMatch;
      if (!hit) return;
      const [, property = "", value = "", trailing = ""] = hit;
      if (trailing.includes("optical")) return;

      for (const [literal, num = "0", unit = "px"] of value.matchAll(LENGTH_LITERAL)) {
        if (toPx(Number(num), unit) < MIN_ENFORCED_PX) continue;
        if (inDensityBlock && !match) {
          const componentName = relative(ROOT_DIR, file).split("/")[3] ?? "";
          if (PENDING_DENSITY_MIGRATION.has(componentName)) continue;
          violations.push(
            `${relative(ROOT_DIR, file)}:${index + 1}  ${property}: ${literal} → [data-density] blocks must use Tier-2 tokens (see tokens.css)`,
          );
          continue;
        }
        violations.push(
          `${relative(ROOT_DIR, file)}:${index + 1}  ${property}: ${literal} → use var(--shin-space-*) or a semantic density token`,
        );
      }
    });
  }
}

if (violations.length > 0) {
  console.error(`✖ Found ${violations.length} hardcoded spacing literal(s):\n`);
  for (const violation of violations) console.error(`  ${violation}`);
  console.error(
    "\nUse the t-shirt scale (--shin-space-3xs … 3xl). For intentional optical nudges, add an `/* optical */` comment.",
  );
  process.exit(1);
}

console.log("✔ All spacing declarations use --shin-space-* tokens.");

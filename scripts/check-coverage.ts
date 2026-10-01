import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { collectCoverageTotals } from "./lib/coverage-totals";

const ROOT_DIR = resolve(import.meta.dirname, "..");
const BASELINE_FILE = resolve(ROOT_DIR, "scripts/coverage-baseline.json");

// Aggregate thresholds for source files only (dist bundles, test files, and the
// test bootstrap are excluded). The ratchet baseline lives in
// `scripts/coverage-baseline.json` and can only be raised via
// `bun run ratchet:coverage` — it never lowers automatically.
const FLOOR = {
  lines: 0.9,
  functions: 0.85,
} as const;

interface CoverageBaseline {
  lines: number;
  functions: number;
}

function readBaseline(): CoverageBaseline {
  try {
    const parsed = JSON.parse(readFileSync(BASELINE_FILE, "utf-8")) as Partial<CoverageBaseline>;
    return {
      lines: Math.max(FLOOR.lines, typeof parsed.lines === "number" ? parsed.lines : FLOOR.lines),
      functions: Math.max(
        FLOOR.functions,
        typeof parsed.functions === "number" ? parsed.functions : FLOOR.functions,
      ),
    };
  } catch {
    return { ...FLOOR };
  }
}

const THRESHOLDS = readBaseline();

const totals = collectCoverageTotals();

const lineRatio = totals.linesHit / totals.linesFound;
const functionRatio = totals.functionsHit / totals.functionsFound;
const format = (ratio: number): string => `${(ratio * 100).toFixed(2)}%`;

console.log("\n📊 ShinUI Coverage Gate (source files only, ratcheted)");
console.log("━".repeat(64));
console.log(
  `Lines:     ${format(lineRatio)} (${totals.linesHit}/${totals.linesFound}) — min ${format(THRESHOLDS.lines)}`,
);
console.log(
  `Functions: ${format(functionRatio)} (${totals.functionsHit}/${totals.functionsFound}) — min ${format(THRESHOLDS.functions)}`,
);

// Guard against a corrupt/empty lcov report silently passing (NaN < threshold is false).
if (totals.linesFound === 0 || totals.functionsFound === 0) {
  console.error("\n❌ coverage/lcov.info contains no countable records — failing the gate.\n");
  process.exit(1);
}

const failures: string[] = [];
if (lineRatio < THRESHOLDS.lines) failures.push("lines");
if (functionRatio < THRESHOLDS.functions) failures.push("functions");

if (failures.length > 0) {
  console.error(`
❌ Coverage below the ratcheted baseline: ${failures.join(", ")}`);
  console.error(
    "   The baseline never lowers automatically. Improve coverage above the baseline,\n" +
      "   then run `bun run ratchet:coverage` and commit scripts/coverage-baseline.json.\n" +
      "   To intentionally lower it, edit scripts/coverage-baseline.json by hand.\n",
  );
  process.exit(1);
}

console.log("\n✅ Coverage gate passed.\n");

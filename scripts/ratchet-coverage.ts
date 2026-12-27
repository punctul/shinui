import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  type CoverageBaseline,
  parseCoverageBaseline,
  ratchetCoverageBaseline,
} from "./lib/coverage-baseline";
import { collectCoverageTotals } from "./lib/coverage-totals";

const ROOT_DIR = resolve(import.meta.dirname, "..");
const BASELINE_FILE = resolve(ROOT_DIR, "scripts/coverage-baseline.json");

const totals = collectCoverageTotals();

if (totals.linesFound === 0 || totals.functionsFound === 0) {
  console.error("❌ coverage/lcov.info contains no countable records — refusing to ratchet.\n");
  process.exit(1);
}

const current = {
  lines: totals.linesHit / totals.linesFound,
  functions: totals.functionsHit / totals.functionsFound,
};

let baseline: CoverageBaseline = {};
if (existsSync(BASELINE_FILE)) {
  try {
    baseline = parseCoverageBaseline(readFileSync(BASELINE_FILE, "utf-8"));
  } catch (error) {
    console.error(`❌ ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

const next = ratchetCoverageBaseline(baseline, current);

writeFileSync(BASELINE_FILE, `${JSON.stringify(next, null, 2)}\n`);

const format = (ratio: number): string => `${(ratio * 100).toFixed(2)}%`;
console.log("📈 ShinUI Coverage Ratchet");
console.log("━".repeat(64));
console.log(`Lines:     ${format(baseline.lines ?? 0)} → ${format(next.lines)}`);
console.log(`Functions: ${format(baseline.functions ?? 0)} → ${format(next.functions)}`);
console.log("\n✅ Baseline updated in scripts/coverage-baseline.json — commit it.\n");

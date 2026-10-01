import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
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

let baseline: { lines?: number; functions?: number } = {};
if (existsSync(BASELINE_FILE)) {
  try {
    baseline = JSON.parse(readFileSync(BASELINE_FILE, "utf-8")) as {
      lines?: number;
      functions?: number;
    };
  } catch {
    baseline = {};
  }
}

const next = {
  lines: Math.max(baseline.lines ?? 0, current.lines),
  functions: Math.max(baseline.functions ?? 0, current.functions),
};

writeFileSync(BASELINE_FILE, `${JSON.stringify(next, null, 2)}\n`);

const format = (ratio: number): string => `${(ratio * 100).toFixed(2)}%`;
console.log("📈 ShinUI Coverage Ratchet");
console.log("━".repeat(64));
console.log(`Lines:     ${format(baseline.lines ?? 0)} → ${format(next.lines)}`);
console.log(`Functions: ${format(baseline.functions ?? 0)} → ${format(next.functions)}`);
console.log("\n✅ Baseline updated in scripts/coverage-baseline.json — commit it.\n");

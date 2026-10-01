import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface CoverageTotals {
  linesFound: number;
  linesHit: number;
  functionsFound: number;
  functionsHit: number;
}

const ROOT_DIR = resolve(import.meta.dirname, "..", "..");
const LCOV_FILE = resolve(ROOT_DIR, "coverage/lcov.info");

const SKIP_PATTERNS = ["/dist/", "/__tests__/", "test-setup.ts"];

function isCounted(sourcePath: string): boolean {
  return !SKIP_PATTERNS.some((pattern) => sourcePath.includes(pattern));
}

/**
 * Aggregates hit/found totals from coverage/lcov.info, skipping dist bundles,
 * test files, and the test bootstrap.
 */
export function collectCoverageTotals(): CoverageTotals {
  if (!existsSync(LCOV_FILE)) {
    console.error("❌ coverage/lcov.info not found. Run `bun run test:coverage` first.");
    process.exit(1);
  }

  const totals: CoverageTotals = {
    linesFound: 0,
    linesHit: 0,
    functionsFound: 0,
    functionsHit: 0,
  };

  let currentFileCounted = false;
  for (const line of readFileSync(LCOV_FILE, "utf-8").split("\n")) {
    if (line.startsWith("SF:")) {
      currentFileCounted = isCounted(line.slice(3).trim());
      continue;
    }
    if (!currentFileCounted) continue;

    if (line.startsWith("LF:")) {
      totals.linesFound += Number.parseInt(line.slice(3), 10);
    } else if (line.startsWith("LH:")) {
      totals.linesHit += Number.parseInt(line.slice(3), 10);
    } else if (line.startsWith("FNF:")) {
      totals.functionsFound += Number.parseInt(line.slice(4), 10);
    } else if (line.startsWith("FNH:")) {
      totals.functionsHit += Number.parseInt(line.slice(4), 10);
    }
  }

  return totals;
}

export interface BoxPlotStats {
  /** Lowest value inside the Tukey fences (whisker bottom). */
  min: number;
  q1: number;
  median: number;
  q3: number;
  /** Highest value inside the Tukey fences (whisker top). */
  max: number;
  /** Values outside `1.5 * IQR` from the quartiles. */
  outliers: number[];
}

function quantile(sorted: readonly number[], p: number): number {
  if (sorted.length === 1) return sorted[0]!;
  const index = (sorted.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  const low = sorted[lower]!;
  const high = sorted[upper]!;
  return low + (high - low) * weight;
}

/**
 * Computes a Tukey five-number summary (R-7 quantiles) plus outliers for one
 * box-plot series. Non-finite values are dropped; empty input returns null.
 */
export function getBoxPlotStats(values: readonly number[]): BoxPlotStats | null {
  const sorted = values.filter((value) => Number.isFinite(value)).toSorted((a, b) => a - b);
  if (sorted.length === 0) return null;

  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowFence = q1 - 1.5 * iqr;
  const highFence = q3 + 1.5 * iqr;

  const inliers = sorted.filter((value) => value >= lowFence && value <= highFence);
  const outliers = sorted.filter((value) => value < lowFence || value > highFence);

  return {
    min: inliers[0] ?? sorted[0]!,
    max: inliers[inliers.length - 1] ?? sorted[sorted.length - 1]!,
    q1,
    median,
    q3,
    outliers,
  };
}

export interface WaterfallDatum {
  value: number;
  [key: string]: unknown;
}

export interface WaterfallStep {
  /** Cumulative value before this step. */
  start: number;
  /** Cumulative value after this step. */
  end: number;
  /** The signed change for this step. */
  delta: number;
}

/**
 * Converts signed deltas into absolute start/end positions for a waterfall
 * chart. The source array is never mutated; non-finite deltas become 0 so one
 * bad datum cannot produce `NaN` geometry.
 */
export function getWaterfallSeries(data: readonly WaterfallDatum[], start = 0): WaterfallStep[] {
  let cursor = Number.isFinite(start) ? start : 0;

  return data.map((item) => {
    const delta = Number.isFinite(item.value) ? item.value : 0;
    const next = cursor + delta;
    const step: WaterfallStep = { start: cursor, end: next, delta };
    cursor = next;
    return step;
  });
}

import { describe, expect, it } from "bun:test";
import { getWaterfallSeries } from "../waterfall";

describe("getWaterfallSeries", () => {
  it("returns an empty series for empty input", () => {
    expect(getWaterfallSeries([])).toEqual([]);
  });

  it("converts signed deltas into cumulative steps", () => {
    const steps = getWaterfallSeries([{ value: 20 }, { value: -50 }], 100);
    expect(steps).toEqual([
      { start: 100, end: 120, delta: 20 },
      { start: 120, end: 70, delta: -50 },
    ]);
  });

  it("treats non-finite values as zero and does not mutate input", () => {
    const data = [{ value: Number.NaN }, { value: 10 }];
    const steps = getWaterfallSeries(data);
    expect(steps[0]).toEqual({ start: 0, end: 0, delta: 0 });
    expect(steps[1]).toEqual({ start: 0, end: 10, delta: 10 });
    expect(Number.isNaN(data[0]!.value)).toBe(true);
  });
});

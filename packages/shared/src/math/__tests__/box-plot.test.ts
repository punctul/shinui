import { describe, expect, it } from "bun:test";
import { getBoxPlotStats } from "../box-plot";

describe("getBoxPlotStats", () => {
  it("returns null for empty or all-invalid input", () => {
    expect(getBoxPlotStats([])).toBeNull();
    expect(getBoxPlotStats([Number.NaN, Number.POSITIVE_INFINITY])).toBeNull();
  });

  it("computes R-7 quartiles for a symmetric series", () => {
    const stats = getBoxPlotStats([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(stats).toEqual({
      min: 1,
      q1: 3,
      median: 5,
      q3: 7,
      max: 9,
      outliers: [],
    });
  });

  it("separates Tukey outliers from the whiskers", () => {
    const stats = getBoxPlotStats([1, 2, 3, 4, 5, 100]);
    expect(stats?.q1).toBeCloseTo(2.25);
    expect(stats?.median).toBeCloseTo(3.5);
    expect(stats?.q3).toBeCloseTo(4.75);
    expect(stats?.max).toBe(5);
    expect(stats?.outliers).toEqual([100]);
  });

  it("handles a single value", () => {
    expect(getBoxPlotStats([42])).toEqual({
      min: 42,
      q1: 42,
      median: 42,
      q3: 42,
      max: 42,
      outliers: [],
    });
  });
});

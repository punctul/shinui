import { describe, expect, test } from "bun:test";
import { normalizeData } from "..";
import { formatDefaultTick } from "../utils/chart-utils";

describe("Chart Primitives & Utilities", () => {
  test("normalizeData transforms number arrays into ChartDataPoint objects", () => {
    const raw = [10, 20, 30];
    const normalized = normalizeData(raw);

    expect(normalized).toEqual([
      { label: 1, value: 10 },
      { label: 2, value: 20 },
      { label: 3, value: 30 },
    ]);
  });

  test("keeps small non-zero tick values readable", () => {
    expect(formatDefaultTick(0.001)).toBe(0.001);
    expect(formatDefaultTick(0.003)).toBe(0.003);
    expect(formatDefaultTick(0.5)).toBe(0.5);
    expect(formatDefaultTick(0)).toBe(0);
  });
});

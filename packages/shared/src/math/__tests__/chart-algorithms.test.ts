import { describe, expect, it } from "bun:test";
import { downsampleLTTB, findClosestIndexBinary } from "../chart-algorithms";

describe("findClosestIndexBinary", () => {
  it("returns 0 for empty or single item", () => {
    const scaleX = (i: number) => i * 10;
    expect(findClosestIndexBinary(50, scaleX, 0)).toBe(0);
    expect(findClosestIndexBinary(50, scaleX, 1)).toBe(0);
  });

  it("finds exact matches", () => {
    const scaleX = (i: number) => i * 10;
    expect(findClosestIndexBinary(0, scaleX, 5)).toBe(0);
    expect(findClosestIndexBinary(20, scaleX, 5)).toBe(2);
    expect(findClosestIndexBinary(40, scaleX, 5)).toBe(4);
  });

  it("finds closest indices for values between points", () => {
    const scaleX = (i: number) => i * 10; // [0, 10, 20, 30, 40]
    expect(findClosestIndexBinary(4, scaleX, 5)).toBe(0);
    expect(findClosestIndexBinary(6, scaleX, 5)).toBe(1);
    expect(findClosestIndexBinary(18, scaleX, 5)).toBe(2);
    expect(findClosestIndexBinary(21, scaleX, 5)).toBe(2);
    expect(findClosestIndexBinary(26, scaleX, 5)).toBe(3);
  });

  it("handles out of bounds coordinates", () => {
    const scaleX = (i: number) => 10 + i * 10; // [10, 20, 30]
    expect(findClosestIndexBinary(-10, scaleX, 3)).toBe(0);
    expect(findClosestIndexBinary(100, scaleX, 3)).toBe(2);
  });
});

describe("downsampleLTTB", () => {
  const data: [number, number][] = Array.from({ length: 10 }, (_, i) => [i, i * i]);

  it("handles empty data and non-finite thresholds safely", () => {
    expect(downsampleLTTB([], Number.NaN)).toEqual([]);
    expect(downsampleLTTB(data, Number.NaN)).toEqual(data);
    expect(downsampleLTTB(data, Number.POSITIVE_INFINITY)).toEqual(data);
  });

  it("floors fractional thresholds without exceeding the cap", () => {
    expect(downsampleLTTB(data, 2.5)).toHaveLength(2);
    expect(downsampleLTTB(data, 3.9)).toHaveLength(3);
    expect(downsampleLTTB(data, 3.9)[0]).toEqual(data[0]);
    expect(downsampleLTTB(data, 3.9)[2]).toEqual(data[data.length - 1]);
  });
});

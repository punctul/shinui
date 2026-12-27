import { describe, expect, test } from "bun:test";
import {
  contrastRatio,
  formatContrastBadge,
  oklchToLinearSrgb,
  relativeLuminance,
} from "../theme-contrast";

describe("oklchToLinearSrgb", () => {
  test("maps white and black extremes", () => {
    const white = oklchToLinearSrgb(1, 0, 120);
    for (const channel of white) expect(channel).toBeCloseTo(1, 10);
    const black = oklchToLinearSrgb(0, 0, 120);
    for (const channel of black) expect(channel).toBeCloseTo(0, 10);
  });

  test("clamps channels to 0..1 for out-of-gamut input", () => {
    for (const channels of [oklchToLinearSrgb(1.5, 2, 30), oklchToLinearSrgb(0, 0.5, 200)]) {
      for (const channel of channels) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("contrastRatio", () => {
  test("black against white is about 21", () => {
    expect(contrastRatio([0, 0, 0], [1, 0, 0])).toBeCloseTo(21, 5);
    expect(contrastRatio([1, 0, 0], [0, 0, 0])).toBeCloseTo(21, 5);
  });

  test("identical colors have ratio 1", () => {
    const color: readonly [number, number, number] = [0.5, 0.1, 200];
    expect(contrastRatio(color, color)).toBeCloseTo(1, 10);
    expect(relativeLuminance(0.5, 0.1, 200)).toBeGreaterThan(0);
  });
});

describe("formatContrastBadge", () => {
  test("maps thresholds to labels and colors", () => {
    expect(formatContrastBadge(7)).toEqual({ label: "7.00:1 AAA", color: "success" });
    expect(formatContrastBadge(9.123)).toEqual({ label: "9.12:1 AAA", color: "success" });
    expect(formatContrastBadge(4.5)).toEqual({ label: "4.50:1 AA", color: "success" });
    expect(formatContrastBadge(4.49)).toEqual({ label: "4.49:1 Large", color: "warning" });
    expect(formatContrastBadge(3)).toEqual({ label: "3.00:1 Large", color: "warning" });
    expect(formatContrastBadge(2.999)).toEqual({ label: "3.00:1 Fail", color: "danger" });
    expect(formatContrastBadge(1.234)).toEqual({ label: "1.23:1 Fail", color: "danger" });
  });
});

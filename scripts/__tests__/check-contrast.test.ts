import { describe, expect, test } from "bun:test";
import { mixOklch, resolveOklch } from "../check-contrast";

describe("check-contrast", () => {
  test("single-percentage color-mix uses 100 - weight for the second color", () => {
    const map = new Map<string, string>([
      ["a", "oklch(0.8 0.2 60)"],
      ["b", "oklch(0.2 0.1 60)"],
      ["mixed", "color-mix(in oklch, var(--shin-a) 58%, var(--shin-b))"],
    ]);

    const [l, c, h] = resolveOklch("mixed", map);
    expect(l).toBeCloseTo(0.8 * 0.58 + 0.2 * 0.42, 6);
    expect(c).toBeCloseTo(0.2 * 0.58 + 0.1 * 0.42, 6);
    expect(h).toBeCloseTo(60, 6);
  });

  test("mixOklch uses polar shorter-arc interpolation and preserves chromatic hue", () => {
    const achromatic = mixOklch([0.5, 0.2, 120], [1, 0, 0], 0.5);
    expect(achromatic[0]).toBeCloseTo(0.75, 6);
    expect(achromatic[1]).toBeCloseTo(0.1, 6);
    expect(achromatic[2]).toBeCloseTo(120, 6);

    const wrapped = mixOklch([0.5, 0.2, 350], [0.5, 0.2, 10], 0.5);
    expect(wrapped[2]).toBeCloseTo(0, 6);
  });

  test("resolves diamond token graphs without false cycle errors and rejects true cycles", () => {
    const diamond = new Map<string, string>([
      ["base", "oklch(0.6 0.15 200)"],
      ["left", "var(--shin-base)"],
      ["right", "var(--shin-base)"],
      ["top", "color-mix(in oklch, var(--shin-left), var(--shin-right))"],
    ]);
    const [l, c, h] = resolveOklch("top", diamond);
    expect(l).toBeCloseTo(0.6, 6);
    expect(c).toBeCloseTo(0.15, 6);
    expect(h).toBeCloseTo(200, 6);

    const cycle = new Map<string, string>([
      ["x", "var(--shin-y)"],
      ["y", "var(--shin-x)"],
    ]);
    expect(() => resolveOklch("x", cycle)).toThrow("Circular token reference");
  });
});

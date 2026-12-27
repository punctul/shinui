import { describe, expect, test } from "bun:test";
import { colorsEqual, formatHex, parseColor } from "../color";

describe("color helpers", () => {
  test("parses 3/4/6/8 digit hex and rgb/rgba", () => {
    expect(parseColor("#abc")).toEqual({ r: 0xaa, g: 0xbb, b: 0xcc, a: 255 });
    expect(parseColor("#abc8")).toEqual({ r: 0xaa, g: 0xbb, b: 0xcc, a: 0x88 });
    expect(parseColor("#112233")).toEqual({ r: 0x11, g: 0x22, b: 0x33, a: 255 });
    expect(parseColor("#11223380")).toEqual({ r: 0x11, g: 0x22, b: 0x33, a: 0x80 });
    expect(parseColor("rgb(79, 138, 232)")).toEqual({ r: 79, g: 138, b: 232, a: 255 });
    expect(parseColor("rgba(20, 20, 20, 0.2)")?.a).toBe(51);
    expect(parseColor("rgb(255, 100, 50%)")).toBeNull();
    expect(parseColor("rgb(1 2 3 / 0.5)")?.a).toBe(128);
    expect(parseColor("not-a-color")).toBeNull();
  });

  test("parses percent alpha and decimal rgb channels", () => {
    expect(parseColor("rgba(0, 0, 0, 50%)")).toEqual({ r: 0, g: 0, b: 0, a: 128 });
    expect(parseColor("rgb(0 0 0 / 50%)")?.a).toBe(128);
    expect(parseColor("rgb(79.5 138 232)")).toEqual({ r: 80, g: 138, b: 232, a: 255 });
  });

  test("rejects pathological whitespace rgb input without catastrophic backtracking", () => {
    const start = performance.now();
    const evil = `rgb(1${" ".repeat(5000)}2${" ".repeat(5000)}3!)`;
    expect(parseColor(evil)).toBeNull();
    expect(performance.now() - start).toBeLessThan(100);
  });

  test("formats canonical hex and compares RGBA exactly", () => {
    expect(formatHex({ r: 17, g: 34, b: 51, a: 128 }, false)).toBe("#112233");
    expect(formatHex({ r: 17, g: 34, b: 51, a: 128 }, true)).toBe("#11223380");
    expect(formatHex(parseColor("#abc")!, true)).toBe("#aabbccff");
    expect(colorsEqual(parseColor("#f00")!, parseColor("#ff0000")!)).toBe(true);
    expect(colorsEqual(parseColor("#ff0000")!, parseColor("#ff000080")!)).toBe(false);
  });
});

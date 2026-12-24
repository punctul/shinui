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
    expect(parseColor("not-a-color")).toBeNull();
  });

  test("formats canonical hex and compares RGBA exactly", () => {
    expect(formatHex({ r: 17, g: 34, b: 51, a: 128 }, false)).toBe("#112233");
    expect(formatHex({ r: 17, g: 34, b: 51, a: 128 }, true)).toBe("#11223380");
    expect(formatHex(parseColor("#abc")!, true)).toBe("#aabbccff");
    expect(colorsEqual(parseColor("#f00")!, parseColor("#ff0000")!)).toBe(true);
    expect(colorsEqual(parseColor("#ff0000")!, parseColor("#ff000080")!)).toBe(false);
  });
});

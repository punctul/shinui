import { describe, expect, it } from "bun:test";
import { normalizeSearchText } from "../text";

describe("normalizeSearchText", () => {
  it("folds case and Vietnamese diacritics", () => {
    expect(normalizeSearchText("Đà Nẵng")).toBe("da nang");
    expect(normalizeSearchText("THỪA THIÊN HUẾ")).toBe("thua thien hue");
    expect(normalizeSearchText("đường")).toBe("duong");
  });

  it("folds precomposed and decomposed input to the same value", () => {
    expect(normalizeSearchText("Café".normalize("NFD"))).toBe("cafe");
    expect(normalizeSearchText("Café".normalize("NFC"))).toBe("cafe");
    expect(normalizeSearchText("İzmir")).toBe("izmir");
  });

  it("keeps meaningful marks and syllables in other scripts", () => {
    expect(normalizeSearchText("ที่นี่")).toBe("ที่นี่");
    expect(normalizeSearchText("हिन्दी")).toBe("हिन्दी".normalize("NFC"));
    expect(normalizeSearchText("각")).toBe("각");
    expect(normalizeSearchText("각").includes(normalizeSearchText("가"))).toBe(false);
  });

  it("leaves whitespace and symbols alone", () => {
    expect(normalizeSearchText("  C++ / F#  ")).toBe("  c++ / f#  ");
  });
});

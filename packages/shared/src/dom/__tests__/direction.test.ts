import { describe, expect, test } from "bun:test";
import { isRtlElement } from "../direction";

describe("isRtlElement", () => {
  test("detects right-to-left computed direction", () => {
    const ltr = document.createElement("div");
    ltr.style.direction = "ltr";
    const rtl = document.createElement("div");
    rtl.style.direction = "rtl";
    document.body.append(ltr, rtl);
    try {
      expect(isRtlElement(ltr)).toBe(false);
      expect(isRtlElement(rtl)).toBe(true);
      expect(isRtlElement(null)).toBe(false);
      expect(isRtlElement(undefined)).toBe(false);

      const dirHost = document.createElement("div");
      dirHost.setAttribute("dir", "rtl");
      const dirChild = document.createElement("button");
      dirHost.append(dirChild);
      const dirOverride = document.createElement("div");
      dirOverride.setAttribute("dir", "ltr");
      dirHost.append(dirOverride);
      document.body.append(dirHost);
      try {
        expect(isRtlElement(dirChild)).toBe(true);
        expect(isRtlElement(dirOverride)).toBe(false);
      } finally {
        dirHost.remove();
      }

      // Simulate a real browser where `[dir="rtl"]` resolves to computed "rtl"
      // and a descendant overrides it via a CSS class (`direction: ltr`),
      // with no inline style attribute.
      const cssHost = document.createElement("div");
      cssHost.setAttribute("dir", "rtl");
      const cssLtrChild = document.createElement("button");
      cssHost.append(cssLtrChild);
      document.body.append(cssHost);
      const originalGetComputedStyle = globalThis.getComputedStyle;
      Object.defineProperty(globalThis, "getComputedStyle", {
        configurable: true,
        value: (el: Element) => {
          if (el === cssHost) return { direction: "rtl" } as CSSStyleDeclaration;
          if (el === cssLtrChild) return { direction: "ltr" } as CSSStyleDeclaration;
          return originalGetComputedStyle(el);
        },
      });
      try {
        expect(isRtlElement(cssLtrChild)).toBe(false);
      } finally {
        Object.defineProperty(globalThis, "getComputedStyle", {
          configurable: true,
          value: originalGetComputedStyle,
        });
        cssHost.remove();
      }
    } finally {
      ltr.remove();
      rtl.remove();
    }
  });

  test("returns false when getComputedStyle is unavailable", () => {
    const element = document.createElement("div");
    element.style.direction = "rtl";
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "getComputedStyle");
    Object.defineProperty(globalThis, "getComputedStyle", {
      configurable: true,
      value: undefined,
    });
    try {
      expect(isRtlElement(element)).toBe(false);
    } finally {
      if (descriptor) Object.defineProperty(globalThis, "getComputedStyle", descriptor);
    }
  });
});

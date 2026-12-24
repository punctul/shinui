import { describe, expect, test } from "bun:test";
import { prefersReducedMotion } from "../prefers-reduced-motion";

function mockMatchMedia(matches: boolean) {
  const original = globalThis.window?.matchMedia;
  Object.defineProperty(globalThis.window ?? globalThis, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" && matches,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
  return () => {
    if (globalThis.window) {
      Object.defineProperty(globalThis.window, "matchMedia", {
        configurable: true,
        writable: true,
        value: original,
      });
    }
  };
}

describe("prefersReducedMotion", () => {
  test("returns false when matchMedia is unavailable", () => {
    const original = globalThis.window?.matchMedia;
    Object.defineProperty(globalThis.window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    try {
      expect(prefersReducedMotion()).toBe(false);
    } finally {
      Object.defineProperty(globalThis.window, "matchMedia", {
        configurable: true,
        writable: true,
        value: original,
      });
    }
  });

  test("reflects the live OS preference on every call", () => {
    const restore = mockMatchMedia(false);
    try {
      expect(prefersReducedMotion()).toBe(false);
      const restoreReduced = mockMatchMedia(true);
      try {
        expect(prefersReducedMotion()).toBe(true);
      } finally {
        restoreReduced();
      }
      expect(prefersReducedMotion()).toBe(false);
    } finally {
      restore();
    }
  });
});

import { describe, expect, it } from "bun:test";
import {
  clamp,
  cn,
  composeEventHandlers,
  downsampleLTTB,
  formatDateInput,
  getActiveElement,
  getLinearPath,
  getLinearScale,
  getMonotoneSplinePath,
  isBrowser,
  KEYS,
  mergeRefs,
  TIMING,
} from "../index";

describe("@punctul/shared", () => {
  describe("constants", () => {
    it("should export standard keyboard keys", () => {
      expect(KEYS.Escape).toBe("Escape");
      expect(KEYS.Enter).toBe("Enter");
      expect(KEYS.Space).toBe(" ");
      expect(KEYS.Tab).toBe("Tab");
      expect(KEYS.ArrowUp).toBe("ArrowUp");
      expect(KEYS.ArrowDown).toBe("ArrowDown");
      expect(KEYS.ArrowLeft).toBe("ArrowLeft");
      expect(KEYS.ArrowRight).toBe("ArrowRight");
      expect(KEYS.Home).toBe("Home");
      expect(KEYS.End).toBe("End");
    });

    it("should export timing constants", () => {
      expect(TIMING.TransitionFast).toBe(100);
      expect(TIMING.TransitionDefault).toBe(150);
      expect(TIMING.DebounceDefault).toBe(200);
    });
  });

  describe("dom utilities", () => {
    it("should provide environment flags", () => {
      expect(typeof isBrowser).toBe("boolean");
    });

    it("should merge multiple refs correctly", () => {
      let refValue1: HTMLDivElement | null = null;
      let refValue2: HTMLDivElement | null = null;
      const refObject = { current: null as HTMLDivElement | null };

      const merged = mergeRefs<HTMLDivElement>(
        (node) => {
          refValue1 = node;
        },
        refObject,
        (node) => {
          refValue2 = node;
        },
      );

      const fakeElement = {} as HTMLDivElement;
      merged(fakeElement);

      expect<HTMLDivElement | null>(refValue1).toBe(fakeElement);
      expect<HTMLDivElement | null>(refObject.current).toBe(fakeElement);
      expect<HTMLDivElement | null>(refValue2).toBe(fakeElement);

      merged(null);
      expect(refValue1).toBeNull();
      expect(refObject.current).toBeNull();
      expect(refValue2).toBeNull();
    });

    it("should compose event handlers with default prevention check", () => {
      let originalCalled = false;
      let ourCalled = false;

      const event = {
        defaultPrevented: false,
        preventDefault() {
          event.defaultPrevented = true;
        },
      } as unknown as React.SyntheticEvent;

      const composed = composeEventHandlers(
        () => {
          originalCalled = true;
          event.preventDefault();
        },
        () => {
          ourCalled = true;
        },
      );

      composed(event);
      expect(originalCalled).toBe(true);
      expect(ourCalled).toBe(false); // skipped because default was prevented
    });

    it("should call both handlers if default is not prevented", () => {
      let originalCalled = false;
      let ourCalled = false;

      const event = {
        defaultPrevented: false,
      } as unknown as React.SyntheticEvent;

      const composed = composeEventHandlers(
        () => {
          originalCalled = true;
        },
        () => {
          ourCalled = true;
        },
      );

      composed(event);
      expect(originalCalled).toBe(true);
      expect(ourCalled).toBe(true);
    });

    it("should handle getActiveElement safely", () => {
      const active = getActiveElement();
      // In happy-dom / browser env, active is document.body or null
      expect(active !== undefined).toBe(true);
    });
  });

  describe("date utilities", () => {
    it("serializes calendar dates as local YYYY-MM-DD values", () => {
      expect(formatDateInput(new Date(2025, 5, 15, 23, 30))).toBe("2025-06-15");
      expect(formatDateInput(new Date(2025, 0, 2, 0, 15))).toBe("2025-01-02");
    });
  });

  describe("math utilities", () => {
    it("should clamp values within bounds", () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it("should compute linear scale function", () => {
      const scale = getLinearScale([0, 100], [0, 500]);
      expect(scale(50)).toBe(250);
      expect(scale(0)).toBe(0);
      expect(scale(100)).toBe(500);

      // Safe with equal min and max
      const flatScale = getLinearScale([5, 5], [0, 100]);
      expect(flatScale(5)).toBe(50);
    });

    it("should downsample points using LTTB", () => {
      const data: [number, number][] = Array.from({ length: 50 }, (_, i) => [i, Math.sin(i)]);
      const sampled = downsampleLTTB(data, 10);
      expect(sampled.length).toBe(10);
      expect(sampled[0]).toEqual(data[0]!);
      expect(sampled[sampled.length - 1]).toEqual(data[data.length - 1]!);

      // If threshold is greater or equal to data length
      const full = downsampleLTTB(data, 100);
      expect(full.length).toBe(50);
    });

    it("should generate monotone cubic spline and linear path", () => {
      const points: [number, number][] = [
        [0, 10],
        [10, 30],
        [20, 15],
        [30, 45],
      ];

      const splinePath = getMonotoneSplinePath(points);
      expect(splinePath.startsWith("M 0,10 C")).toBe(true);

      const linearPath = getLinearPath(points);
      expect(linearPath).toBe("M 0.00,10.00 L 10.00,30.00 L 20.00,15.00 L 30.00,45.00");

      expect(getMonotoneSplinePath([])).toBe("");
      expect(getLinearPath([])).toBe("");
    });
  });

  describe("style utilities (cn)", () => {
    it("joins conditional class names without resolving conflicts", () => {
      expect(cn("px-2 py-1", "px-4")).toBe("px-2 py-1 px-4");
      expect(cn("text-red-500", false && "hidden", null, undefined, "text-blue-500")).toBe(
        "text-red-500 text-blue-500",
      );
      expect(cn("shin-btn", { "shin-btn-primary": true, "opacity-50": false })).toBe(
        "shin-btn shin-btn-primary",
      );
    });
  });
});

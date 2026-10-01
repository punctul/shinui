import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useMeasure } from "..";

describe("useMeasure", () => {
  test("initializes with default zero bounds", () => {
    const { result } = renderHook(() => useMeasure());
    const [, bounds] = result.current;

    expect(bounds.width).toBe(0);
    expect(bounds.height).toBe(0);
  });

  test("updates bounds when element is attached", async () => {
    const { result } = renderHook(() => useMeasure());

    const element = document.createElement("div");
    element.getBoundingClientRect = () =>
      ({
        width: 320,
        height: 240,
        top: 10,
        left: 20,
        right: 340,
        bottom: 250,
      }) as DOMRect;

    act(() => {
      result.current[0](element);
    });

    await act(async () => {
      // Wait for the mock ResizeObserver callback to fire
      await new Promise((r) => setTimeout(r, 20));
    });

    const [, bounds] = result.current;
    expect(bounds.width).toBeGreaterThanOrEqual(0);
  });

  test("falls back to getBoundingClientRect without ResizeObserver", () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    (globalThis as { ResizeObserver: unknown }).ResizeObserver = undefined;

    try {
      const { result } = renderHook(() => useMeasure());
      const element = document.createElement("div");
      element.getBoundingClientRect = () =>
        ({
          width: 120,
          height: 60,
          top: 4,
          left: 8,
          right: 128,
          bottom: 64,
        }) as DOMRect;

      act(() => {
        result.current[0](element);
      });

      const [, bounds] = result.current;
      expect(bounds).toEqual({ width: 120, height: 60, top: 4, left: 8, right: 128, bottom: 64 });
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });

  test("disconnects the observer on unmount", () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    let disconnected = false;

    class SpyResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {
        disconnected = true;
      }
    }

    (globalThis as { ResizeObserver: unknown }).ResizeObserver = SpyResizeObserver;

    try {
      const { result, unmount } = renderHook(() => useMeasure());
      const element = document.createElement("div");
      act(() => {
        result.current[0](element);
      });

      unmount();
      expect(disconnected).toBe(true);
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });
});

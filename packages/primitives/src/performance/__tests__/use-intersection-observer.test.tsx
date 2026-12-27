import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useIntersectionObserver } from "..";

describe("useIntersectionObserver", () => {
  test("initializes with null entry", () => {
    const { result } = renderHook(() => useIntersectionObserver());
    expect(result.current[1]).toBeNull();
  });

  test("observes element and captures intersection entry", async () => {
    const { result } = renderHook(() => useIntersectionObserver({ triggerOnce: true }));

    const element = document.createElement("div");

    act(() => {
      result.current[0](element);
    });

    await act(async () => {
      // Wait for the mock IntersectionObserver callback to fire
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(result.current[1]).not.toBeNull();
    expect(result.current[1]?.isIntersecting).toBe(true);
  });

  test("reacts to dynamic enabled toggles", async () => {
    let enabled = false;
    const { result, rerender } = renderHook(() => useIntersectionObserver({ enabled }));

    const element = document.createElement("div");
    act(() => {
      result.current[0](element);
    });

    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(result.current[1]).toBeNull();

    // Toggle enabled to true
    enabled = true;
    rerender();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(result.current[1]).not.toBeNull();
    expect(result.current[1]?.isIntersecting).toBe(true);
  });

  test("keeps a single observer when given an inline threshold array and reads latest entry", () => {
    const OriginalIO = globalThis.IntersectionObserver;
    let constructs = 0;
    let lastCb: IntersectionObserverCallback | null = null;
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        constructs += 1;
        lastCb = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;

    try {
      const { result, rerender } = renderHook(() =>
        useIntersectionObserver({ threshold: [0, 0.5, 1] }),
      );
      const element = document.createElement("div");
      act(() => {
        result.current[0](element);
      });
      rerender();
      rerender();
      expect(constructs).toBe(1);

      act(() => {
        lastCb?.(
          [
            { isIntersecting: false, intersectionRatio: 0 } as IntersectionObserverEntry,
            { isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
      });
      expect(result.current[1]?.intersectionRatio).toBe(1);
      expect(result.current[1]?.isIntersecting).toBe(true);
    } finally {
      globalThis.IntersectionObserver = OriginalIO;
    }
  });
});

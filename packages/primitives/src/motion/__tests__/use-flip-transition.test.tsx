import { describe, expect, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import { useFlipTransition } from "..";

describe("useFlipTransition", () => {
  test("jumps elements back then restores the transition on the next frame", async () => {
    const { result } = renderHook(() => useFlipTransition());

    const moved = document.createElement("div");
    const still = document.createElement("div");

    result.current([
      { element: moved, from: 120, to: 40 },
      { element: still, from: 40, to: 40 },
    ]);

    expect(moved.style.transition).toBe("none");
    expect(moved.style.transform).toBe("translateY(80px)");
    // Unmoved elements are skipped.
    expect(still.style.transition).toBe("");

    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(moved.style.transition).toBe("");
    expect(moved.style.transform).toBe("");
  });

  test("is stable across re-renders", () => {
    const { result, rerender } = renderHook(() => useFlipTransition());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  test("is a no-op when prefers-reduced-motion is reduce", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    })) as unknown as typeof window.matchMedia;

    try {
      const { result } = renderHook(() => useFlipTransition());
      const moved = document.createElement("div");

      result.current([{ element: moved, from: 120, to: 40 }]);

      expect(moved.style.transition).toBe("");
      expect(moved.style.transform).toBe("");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});

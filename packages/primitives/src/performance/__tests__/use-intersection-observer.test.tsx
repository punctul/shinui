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
});

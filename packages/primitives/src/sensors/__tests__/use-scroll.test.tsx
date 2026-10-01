import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useScroll } from "..";

describe("useScroll", () => {
  test("initializes with default scroll coordinates and updates on scroll", async () => {
    const element = document.createElement("div");
    Object.defineProperty(element, "scrollLeft", {
      writable: true,
      configurable: true,
      value: 0,
    });
    Object.defineProperty(element, "scrollTop", {
      writable: true,
      configurable: true,
      value: 0,
    });

    const ref = { current: element };
    const { result } = renderHook(() => useScroll(ref));

    expect(result.current.x).toBe(0);
    expect(result.current.y).toBe(0);
    expect(result.current.isScrolling).toBe(false);

    await act(async () => {
      element.scrollTop = 100;
      element.dispatchEvent(new Event("scroll"));
      await new Promise((r) => setTimeout(r, 20));
    });

    expect(result.current.y).toBe(100);
    expect(result.current.direction).toBe("down");
    expect(result.current.isScrolling).toBe(true);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 300));
    });

    expect(result.current.isScrolling).toBe(false);
    expect(result.current.direction).toBe("idle");
  });
});

import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useHover } from "..";

describe("useHover", () => {
  test("tracks hover state on pointerenter and pointerleave", () => {
    const { result } = renderHook(() => useHover<HTMLDivElement>());
    const element = document.createElement("div");

    act(() => {
      result.current[0](element);
    });

    act(() => {
      element.dispatchEvent(new Event("pointerenter"));
    });
    expect(result.current[1]).toBe(true);

    act(() => {
      element.dispatchEvent(new Event("pointerleave"));
    });
    expect(result.current[1]).toBe(false);
  });

  test("attaches to a node that mounts after the first render", () => {
    const { result } = renderHook(() => useHover<HTMLDivElement>());
    const element = document.createElement("div");

    // The callback ref is invoked later (conditional render / portal).
    act(() => {
      result.current[0](element);
    });

    act(() => {
      element.dispatchEvent(new Event("pointerenter"));
    });
    expect(result.current[1]).toBe(true);
  });

  test("supports enter and leave delays", async () => {
    const { result } = renderHook(() =>
      useHover<HTMLDivElement>({ enterDelay: 20, leaveDelay: 20 }),
    );
    const element = document.createElement("div");

    act(() => {
      result.current[0](element);
    });

    act(() => {
      element.dispatchEvent(new Event("pointerenter"));
    });
    expect(result.current[1]).toBe(false);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(result.current[1]).toBe(true);

    act(() => {
      element.dispatchEvent(new Event("pointerleave"));
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(result.current[1]).toBe(false);
  });

  test("resets isHovered to false when the node detaches while hovered", () => {
    const { result } = renderHook(() => useHover<HTMLDivElement>());
    const element = document.createElement("div");

    let cleanup: (() => void) | undefined;
    act(() => {
      const resultCleanup = result.current[0](element);
      cleanup = typeof resultCleanup === "function" ? resultCleanup : undefined;
    });
    act(() => {
      element.dispatchEvent(new Event("pointerenter"));
    });
    expect(result.current[1]).toBe(true);

    act(() => {
      cleanup?.();
    });
    expect(result.current[1]).toBe(false);
  });
});

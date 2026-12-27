import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useStickToBottom } from "..";

function createScrollable(initialHeight = 500, clientHeight = 200) {
  const element = document.createElement("div");
  let scrollTop = 0;
  let scrollHeight = initialHeight;
  Object.defineProperty(element, "scrollHeight", {
    configurable: true,
    get: () => scrollHeight,
    set: (value: number) => {
      scrollHeight = value;
    },
  });
  Object.defineProperty(element, "clientHeight", { configurable: true, value: clientHeight });
  Object.defineProperty(element, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (value: number) => {
      scrollTop = value;
    },
  });
  return element;
}

describe("useStickToBottom", () => {
  test("pins to bottom on mount when enabled and tracks manual scrolling", () => {
    const { result } = renderHook(() => useStickToBottom<HTMLDivElement>());
    const element = createScrollable();

    act(() => {
      result.current.ref(element);
    });
    expect(element.scrollTop).toBe(500);
    expect(result.current.isAtBottom).toBe(true);

    act(() => {
      element.scrollTop = 0;
      element.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.isAtBottom).toBe(false);

    act(() => {
      element.scrollTop = 300;
      element.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.isAtBottom).toBe(true);
  });

  test("does not auto-scroll when enabled is false", () => {
    const { result } = renderHook(() => useStickToBottom<HTMLDivElement>({ enabled: false }));
    const element = createScrollable();

    act(() => {
      result.current.ref(element);
    });
    expect(element.scrollTop).toBe(0);
    expect(result.current.isAtBottom).toBe(false);
  });

  test("keeps sticking during intermediate smooth scroll frames and stops if user scrolls up", () => {
    const { result } = renderHook(() => useStickToBottom<HTMLDivElement>());
    const element = createScrollable();
    element.scrollTo = (() => {}) as typeof element.scrollTo;

    act(() => {
      result.current.ref(element);
    });
    act(() => {
      element.scrollTop = 0;
      element.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.isAtBottom).toBe(false);

    act(() => {
      result.current.scrollToBottom("smooth");
      // Intermediate downward animation frame
      element.scrollTop = 120;
      element.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.isAtBottom).toBe(true);

    // User interrupts by scrolling upward
    act(() => {
      element.scrollTop = 80;
      element.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.isAtBottom).toBe(false);
  });

  test("scrollToBottom resumes sticking and scrolls to the end", () => {
    const { result } = renderHook(() => useStickToBottom<HTMLDivElement>());
    const element = createScrollable();

    act(() => {
      result.current.ref(element);
    });
    act(() => {
      element.scrollTop = 0;
      element.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.isAtBottom).toBe(false);

    act(() => {
      result.current.scrollToBottom();
    });
    expect(element.scrollTop).toBe(500);
    expect(result.current.isAtBottom).toBe(true);
  });

  test("follows appended children via MutationObserver", async () => {
    const { result } = renderHook(() => useStickToBottom<HTMLDivElement>());
    const element = createScrollable(500, 200);

    act(() => {
      result.current.ref(element);
    });

    await act(async () => {
      (element as unknown as { scrollHeight: number }).scrollHeight = 700;
      element.appendChild(document.createElement("div"));
      // One frame for the coalesced MutationObserver pass to run.
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(element.scrollTop).toBe(700);
    expect(result.current.isAtBottom).toBe(true);
  });

  test("keeps isAtBottom stable during smooth scroll when mutations arrive and enabled is false", async () => {
    const { result } = renderHook(() => useStickToBottom<HTMLDivElement>({ enabled: false }));
    const element = createScrollable(500, 200);
    element.scrollTo = (() => {}) as typeof element.scrollTo;

    act(() => {
      result.current.ref(element);
    });
    expect(result.current.isAtBottom).toBe(false);

    await act(async () => {
      result.current.scrollToBottom("smooth");
      (element as unknown as { scrollHeight: number }).scrollHeight = 600;
      element.appendChild(document.createElement("div"));
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(result.current.isAtBottom).toBe(true);
  });
});

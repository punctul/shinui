import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useVirtualList } from "..";

describe("useVirtualList", () => {
  test("calculates totalSize accurately for fixed height", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", {
      value: 300,
      configurable: true,
    });

    const containerRef = { current: container };

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 1000,
        itemHeight: 50,
        containerRef,
        overscan: 2,
      }),
    );

    expect(result.current.totalSize).toBe(50000);
  });

  test("calculates totalSize for dynamic height function", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", {
      value: 300,
      configurable: true,
    });
    const containerRef = { current: container };

    // Even items: 40px, Odd items: 60px -> average 50px per item
    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 10,
        itemHeight: (index) => (index % 2 === 0 ? 40 : 60),
        containerRef,
      }),
    );

    expect(result.current.totalSize).toBe(500);
  });

  test("renders limited virtualItems slice based on viewport and overscan", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", {
      value: 200,
      configurable: true,
    });
    const containerRef = { current: container };

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 1000,
        itemHeight: 50,
        containerRef,
        overscan: 2,
      }),
    );

    // Initial state: viewport 200, itemHeight 50 -> 4 visible + 2 overscan below = ~6 items
    expect(result.current.virtualItems.length).toBeGreaterThan(0);
    expect(result.current.virtualItems.length).toBeLessThan(15);
    expect(result.current.virtualItems[0]?.index).toBe(0);
  });

  test("supports dynamic element measurement via measureElement", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", {
      value: 400,
      configurable: true,
    });
    const containerRef = { current: container };

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 10,
        itemHeight: 50,
        containerRef,
      }),
    );

    const initialTotal = result.current.totalSize;

    // Simulate node dynamic measurement for index 0 from 50px to 120px
    const mockNode = document.createElement("div");
    mockNode.setAttribute("data-index", "0");
    mockNode.getBoundingClientRect = () =>
      ({
        width: 200,
        height: 120,
        top: 0,
        bottom: 120,
        left: 0,
        right: 200,
      }) as DOMRect;

    act(() => {
      result.current.measureElement(mockNode);
    });

    // Total size should increase by 70px (120 - 50)
    expect(result.current.totalSize).toBe(initialTotal + 70);
  });

  test("scrollToIndex aligns start, center, end and smooth behavior", () => {
    const container = document.createElement("div");
    const scrollTo = mock();
    Object.defineProperty(container, "clientHeight", { value: 100, configurable: true });
    Object.defineProperty(container, "scrollTo", { value: scrollTo, configurable: true });

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 100,
        itemHeight: 50,
        containerRef: { current: container },
      }),
    );

    act(() => result.current.scrollToIndex(10));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 450, behavior: "auto" });

    act(() => result.current.scrollToIndex(10, { align: "center", smooth: true }));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 475, behavior: "smooth" });

    act(() => result.current.scrollToIndex(10, { align: "end" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 450, behavior: "auto" });
  });

  test("binds to a container that mounts after the first render", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", {
      value: 200,
      configurable: true,
    });

    const { result, rerender } = renderHook(
      ({ node }: { node: HTMLElement | null }) =>
        useVirtualList({
          itemCount: 100,
          itemHeight: 20,
          containerRef: { current: node },
        }),
      { initialProps: { node: null as HTMLElement | null } },
    );

    // Falls back to the default viewport before the container exists.
    expect(result.current.viewportSize).toBe(400);

    rerender({ node: container });

    // Previously the viewport effect ran once with a null ref and never re-bound.
    expect(result.current.viewportSize).toBe(200);
    expect(result.current.virtualItems.length).toBeGreaterThan(0);
  });

  test("measureElement returns a React 19 ref cleanup that disconnects the observer", () => {
    interface SpyObserver {
      targets: Element[];
      unobserved: Element[];
      disconnected: boolean;
    }
    const instances: SpyObserver[] = [];
    const OriginalResizeObserver = globalThis.ResizeObserver;

    class SpyResizeObserver {
      targets: Element[] = [];
      unobserved: Element[] = [];
      disconnected = false;
      constructor(_callback: unknown) {
        instances.push(this);
      }
      observe(target: Element) {
        this.targets.push(target);
      }
      unobserve(target: Element) {
        this.unobserved.push(target);
      }
      disconnect() {
        this.disconnected = true;
      }
    }

    (globalThis as { ResizeObserver: unknown }).ResizeObserver = SpyResizeObserver;

    try {
      const container = document.createElement("div");
      Object.defineProperty(container, "clientHeight", {
        value: 300,
        configurable: true,
      });
      const { result } = renderHook(() =>
        useVirtualList({
          itemCount: 5,
          itemHeight: 50,
          containerRef: { current: container },
        }),
      );

      const mockNode = document.createElement("div");
      mockNode.setAttribute("data-index", "0");
      mockNode.getBoundingClientRect = () =>
        ({
          width: 200,
          height: 120,
          top: 0,
          bottom: 120,
          left: 0,
          right: 200,
        }) as DOMRect;

      let cleanupRef: (() => void) | undefined;
      act(() => {
        cleanupRef = result.current.measureElement(mockNode);
      });

      const itemObserver = instances.find((instance) => instance.targets.includes(mockNode));
      expect(itemObserver).toBeDefined();
      expect(typeof cleanupRef).toBe("function");

      cleanupRef?.();
      expect(itemObserver?.unobserved).toContain(mockNode);
      // The observer is shared across items, so cleanup must not disconnect it.
      expect(itemObserver?.disconnected).toBe(false);
    } finally {
      (globalThis as { ResizeObserver: unknown }).ResizeObserver = OriginalResizeObserver;
    }
  });

  test("invalidates measured dynamic heights when resetKey changes and prunes on shrink", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 200, configurable: true });

    const mockNode = document.createElement("div");
    mockNode.setAttribute("data-index", "0");
    let measuredHeight = 90;
    mockNode.getBoundingClientRect = () =>
      ({
        width: 200,
        height: measuredHeight,
        top: 0,
        bottom: measuredHeight,
        left: 0,
        right: 200,
      }) as DOMRect;

    const { result, rerender } = renderHook(
      ({ count, resetKey }: { count: number; resetKey: number }) =>
        useVirtualList({
          itemCount: count,
          itemHeight: () => 40,
          containerRef: { current: container },
          resetKey,
        }),
      { initialProps: { count: 4, resetKey: 1 } },
    );

    act(() => {
      result.current.measureElement(mockNode);
    });
    expect(result.current.totalSize).toBe(90 + 3 * 40);

    measuredHeight = 40;
    rerender({ count: 2, resetKey: 2 });
    expect(result.current.totalSize).toBe(80);
  });
});

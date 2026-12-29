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

  test("recomputes totalSize when the itemHeight callback changes with a new resetKey", () => {
    const container = document.createElement("div");
    const { result, rerender } = renderHook(
      ({ itemHeight, resetKey }: { itemHeight: (index: number) => number; resetKey: number }) =>
        useVirtualList({
          itemCount: 10,
          itemHeight,
          containerRef: { current: container },
          resetKey,
        }),
      { initialProps: { itemHeight: () => 40, resetKey: 1 } },
    );

    expect(result.current.totalSize).toBe(400);

    rerender({ itemHeight: () => 100, resetKey: 2 });
    expect(result.current.totalSize).toBe(1000);
  });

  test("refreshes virtualItems after dynamic measurement and resetKey change", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 400, configurable: true });

    let measuredHeight = 120;
    const mockNode = document.createElement("div");
    mockNode.setAttribute("data-index", "0");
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
      ({ size, resetKey }: { size: () => number; resetKey: number }) =>
        useVirtualList({
          itemCount: 50,
          itemHeight: size,
          containerRef: { current: container },
          resetKey,
        }),
      { initialProps: { size: () => 40, resetKey: 1 } },
    );

    expect(result.current.virtualItems[1]?.start).toBe(40);

    act(() => {
      result.current.measureElement(mockNode);
    });

    expect(result.current.virtualItems[0]?.size).toBe(120);
    expect(result.current.virtualItems[1]?.start).toBe(120);

    measuredHeight = 10;
    rerender({ size: () => 10, resetKey: 2 });
    expect(result.current.virtualItems[1]?.start).toBe(10);
  });

  test("recomputes totalSize when numeric itemHeight changes after a dynamic measurement", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 400, configurable: true });

    const mockNode = document.createElement("div");
    mockNode.setAttribute("data-index", "0");
    mockNode.getBoundingClientRect = () =>
      ({ width: 200, height: 80, top: 0, bottom: 80, left: 0, right: 200 }) as DOMRect;

    const { result, rerender } = renderHook(
      ({ itemHeight }: { itemHeight: number }) =>
        useVirtualList({
          itemCount: 100,
          itemHeight,
          containerRef: { current: container },
        }),
      { initialProps: { itemHeight: 40 } },
    );

    act(() => {
      result.current.measureElement(mockNode);
    });
    expect(result.current.totalSize).toBe(4040);

    rerender({ itemHeight: 60 });
    expect(result.current.totalSize).toBe(6020);
  });

  test("clears measurements synchronously on resetKey change even when container is null", () => {
    const containerRef = { current: null as HTMLDivElement | null };
    const { result, rerender } = renderHook(
      ({ itemHeight, resetKey }: { itemHeight: (index: number) => number; resetKey: number }) =>
        useVirtualList({
          itemCount: 10,
          itemHeight,
          containerRef,
          resetKey,
        }),
      { initialProps: { itemHeight: () => 40, resetKey: 1 } },
    );

    const mockNode = document.createElement("div");
    mockNode.setAttribute("data-index", "0");
    mockNode.getBoundingClientRect = () =>
      ({ width: 200, height: 100, top: 0, bottom: 100, left: 0, right: 200 }) as DOMRect;
    act(() => {
      result.current.measureElement(mockNode);
    });
    expect(result.current.totalSize).toBe(460);

    rerender({ itemHeight: () => 50, resetKey: 2 });
    expect(result.current.totalSize).toBe(500);
  });

  test("renders no items when all item sizes are zero or NaN", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 400, configurable: true });

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 1000,
        itemHeight: 0,
        containerRef: { current: container },
      }),
    );
    expect(result.current.totalSize).toBe(0);
    expect(result.current.virtualItems).toHaveLength(0);

    const nanContainer = document.createElement("div");
    Object.defineProperty(nanContainer, "clientHeight", { value: 400, configurable: true });
    const nanHook = renderHook(() =>
      useVirtualList({
        itemCount: 1000,
        itemHeight: () => Number.NaN,
        containerRef: { current: nanContainer },
      }),
    );
    expect(nanHook.result.current.totalSize).toBe(0);
    expect(nanHook.result.current.virtualItems).toHaveLength(0);
  });

  test("skips observer measurements equal to the estimate to keep the fixed fast path", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 300, configurable: true });

    interface ObserverSpy {
      callback: ResizeObserverCallback;
      targets: Element[];
    }
    const observers: ObserverSpy[] = [];
    const OriginalResizeObserver = globalThis.ResizeObserver;

    class SpyResizeObserver {
      callback: ResizeObserverCallback;
      targets: Element[] = [];
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
        observers.push(this);
      }
      observe(target: Element) {
        this.targets.push(target);
      }
      unobserve() {}
      disconnect() {}
    }

    globalThis.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;
    try {
      const { result, rerender, unmount } = renderHook(
        ({ height }: { height: number | ((index: number) => number) }) =>
          useVirtualList({
            itemCount: 10,
            itemHeight: height,
            containerRef: { current: container },
          }),
        { initialProps: { height: 50 as number | ((index: number) => number) } },
      );

      const node = document.createElement("div");
      node.setAttribute("data-index", "0");
      node.getBoundingClientRect = () =>
        ({
          width: 200,
          height: 50,
          top: 0,
          bottom: 50,
          left: 0,
          right: 200,
        }) as unknown as DOMRect;

      let cleanup: (() => void) | undefined;
      act(() => {
        cleanup = result.current.measureElement(node);
      });

      const shared = observers.find((observer) => observer.targets.includes(node));
      expect(shared).toBeDefined();
      act(() => {
        shared?.callback(
          [
            {
              target: node,
              borderBoxSize: [{ blockSize: 50, inlineSize: 200 }],
            } as unknown as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        );
      });

      rerender({ height: 60 });
      expect(result.current.totalSize).toBe(600);

      cleanup?.();
      unmount();
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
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

  test("skips estimate-equal re-measurements on resetKey change to keep the fixed fast path", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 100, configurable: true });

    const OriginalFloat64Array = globalThis.Float64Array;
    let allocations = 0;
    class SpyFloat64Array extends Float64Array {
      constructor(length: number) {
        super(length);
        allocations += 1;
      }
    }
    (globalThis as { Float64Array: unknown }).Float64Array = SpyFloat64Array;

    try {
      const { result, rerender } = renderHook(
        ({ resetKey }: { resetKey: number }) =>
          useVirtualList({
            itemCount: 10,
            itemHeight: 50,
            containerRef: { current: container },
            resetKey,
          }),
        { initialProps: { resetKey: 1 } },
      );

      const node = document.createElement("div");
      node.setAttribute("data-index", "0");
      node.getBoundingClientRect = () =>
        ({
          width: 200,
          height: 50,
          top: 0,
          bottom: 50,
          left: 0,
          right: 200,
        }) as DOMRect;

      act(() => {
        result.current.measureElement(node);
      });
      expect(allocations).toBe(0);

      rerender({ resetKey: 2 });

      expect(result.current.totalSize).toBe(500);
      expect(allocations).toBe(0);
    } finally {
      (globalThis as { Float64Array: unknown }).Float64Array = OriginalFloat64Array;
    }
  });

  test("updates dynamic item offsets in O(log N) without re-calling itemHeight for every row", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 200, configurable: true });
    let heightCalls = 0;
    const itemHeight = () => {
      heightCalls += 1;
      return 40;
    };

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 500,
        itemHeight,
        containerRef: { current: container },
      }),
    );

    const callsAfterMount = heightCalls;
    expect(result.current.totalSize).toBe(20_000);

    const mockNode = document.createElement("div");
    mockNode.setAttribute("data-index", "0");
    mockNode.getBoundingClientRect = () =>
      ({ width: 200, height: 110, top: 0, bottom: 110, left: 0, right: 200 }) as DOMRect;

    act(() => {
      result.current.measureElement(mockNode);
    });

    expect(result.current.totalSize).toBe(20_070);
    expect(result.current.virtualItems[1]?.start).toBe(110);
    // Only the single measured row's estimate is checked; the 499 other rows are not re-queried.
    expect(heightCalls - callsAfterMount).toBe(1);
  });

  test("defers initialScrollOffset until items exist", () => {
    const container = document.createElement("div");
    Object.defineProperty(container, "clientHeight", { value: 100, configurable: true });
    const containerRef = { current: container };

    const { result, rerender } = renderHook(
      ({ count }: { count: number }) =>
        useVirtualList({
          itemCount: count,
          itemHeight: 40,
          initialScrollOffset: 200,
          containerRef,
        }),
      { initialProps: { count: 0 } },
    );

    expect(container.scrollTop).toBe(0);

    rerender({ count: 50 });
    expect(container.scrollTop).toBe(200);
    expect(result.current.scrollOffset).toBe(200);
  });

  test("reads live scrollTop for back-to-back scrollToIndex auto calls", () => {
    const container = document.createElement("div");
    let scrollTop = 0;
    Object.defineProperty(container, "clientHeight", { value: 200, configurable: true });
    Object.defineProperty(container, "scrollTop", {
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value;
      },
      configurable: true,
    });
    const scrollTo = mock((opts: { top: number }) => {
      scrollTop = opts.top;
    });
    Object.defineProperty(container, "scrollTo", { value: scrollTo, configurable: true });

    const { result } = renderHook(() =>
      useVirtualList({
        itemCount: 100,
        itemHeight: 50,
        containerRef: { current: container },
      }),
    );

    act(() => {
      result.current.scrollToIndex(50, { align: "start" });
      result.current.scrollToIndex(52, { align: "auto" });
    });

    // Item 50 starts at 2500, item 52 spans [2600, 2650] — already inside [2500, 2700].
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 2500, behavior: "auto" });
  });
});

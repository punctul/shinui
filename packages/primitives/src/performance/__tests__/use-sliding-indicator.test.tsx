import { describe, expect, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import { useSlidingIndicator } from "..";

function stubRect(
  element: HTMLElement,
  { left, top, width, height }: { left: number; top: number; width: number; height: number },
) {
  element.getBoundingClientRect = () =>
    ({
      x: left,
      y: top,
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      toJSON: () => ({}),
    }) as DOMRect;
}

describe("useSlidingIndicator", () => {
  test("positions the indicator over the resolved target", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    const item = document.createElement("button");
    container.append(indicator, item);
    document.body.append(container);

    stubRect(container, { left: 10, top: 20, width: 300, height: 40 });
    stubRect(item, { left: 110, top: 20, width: 50, height: 30 });

    const { result } = renderHook(() =>
      useSlidingIndicator({
        resolveTarget: () => item,
        updateKey: "a",
      }),
    );

    result.current.containerRef.current = container;
    result.current.indicatorRef.current = indicator;

    result.current.measure();

    expect(indicator.style.opacity).toBe("1");
    expect(indicator.style.width).toBe("50px");
    expect(indicator.style.height).toBe("30px");
    expect(indicator.style.transform).toBe("translate(100px, 0px)");

    container.remove();
  });

  test("hides the indicator when no target matches", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    container.append(indicator);
    document.body.append(container);

    const { result } = renderHook(() =>
      useSlidingIndicator({ resolveTarget: () => null, updateKey: "none" }),
    );

    result.current.containerRef.current = container;
    result.current.indicatorRef.current = indicator;
    result.current.measure();

    expect(indicator.style.opacity).toBe("0");

    container.remove();
  });

  test("hides the indicator while disabled", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    const item = document.createElement("button");
    container.append(indicator, item);
    document.body.append(container);

    stubRect(item, { left: 0, top: 0, width: 10, height: 10 });

    const { result } = renderHook(() =>
      useSlidingIndicator({ resolveTarget: () => item, enabled: false, updateKey: "x" }),
    );

    result.current.containerRef.current = container;
    result.current.indicatorRef.current = indicator;
    result.current.measure();

    expect(indicator.style.opacity).toBe("0");

    container.remove();
  });

  test("re-measures when the update key changes", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    const first = document.createElement("button");
    const second = document.createElement("button");
    container.append(indicator, first, second);
    document.body.append(container);

    stubRect(container, { left: 0, top: 0, width: 200, height: 40 });
    stubRect(first, { left: 0, top: 0, width: 80, height: 40 });
    stubRect(second, { left: 80, top: 0, width: 120, height: 40 });

    const { result, rerender } = renderHook(
      ({ active }) =>
        useSlidingIndicator({
          resolveTarget: () => (active === "first" ? first : second),
          updateKey: active,
        }),
      { initialProps: { active: "first" } },
    );

    result.current.containerRef.current = container;
    result.current.indicatorRef.current = indicator;
    result.current.measure();
    expect(indicator.style.transform).toBe("translate(0px, 0px)");

    rerender({ active: "second" });
    result.current.measure();
    expect(indicator.style.transform).toBe("translate(80px, 0px)");
    expect(indicator.style.width).toBe("120px");

    container.remove();
  });

  test("observes a container that mounts after the first render", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    const item = document.createElement("button");
    container.append(indicator, item);
    document.body.append(container);

    stubRect(container, { left: 0, top: 0, width: 200, height: 40 });
    stubRect(item, { left: 0, top: 0, width: 80, height: 40 });

    const observed: Element[][] = [];
    const OriginalResizeObserver = globalThis.ResizeObserver;
    class StubResizeObserver {
      seen: Element[] = [];
      constructor() {
        observed.push(this.seen);
      }
      observe(target: Element) {
        this.seen.push(target);
      }
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = StubResizeObserver as unknown as typeof ResizeObserver;

    try {
      const { rerender } = renderHook(
        ({ node }: { node: HTMLDivElement | null }) => {
          const hook = useSlidingIndicator<HTMLDivElement>({
            resolveTarget: () => item,
            updateKey: "a",
          });
          hook.containerRef.current = node;
          hook.indicatorRef.current = indicator;
          return hook;
        },
        { initialProps: { node: null as HTMLDivElement | null } },
      );

      expect(observed.length).toBe(0);

      rerender({ node: container });

      expect(observed.length).toBe(1);
      expect(observed[0]).toContain(container);
      expect(observed[0]).toContain(item);
      expect(indicator.style.width).toBe("80px");
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
      container.remove();
    }
  });

  test("observes both container and active target and disconnects when updateKey changes", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    const first = document.createElement("button");
    const second = document.createElement("button");
    container.append(indicator, first, second);
    document.body.append(container);

    stubRect(container, { left: 0, top: 0, width: 200, height: 40 });
    stubRect(first, { left: 0, top: 0, width: 80, height: 40 });
    stubRect(second, { left: 80, top: 0, width: 120, height: 40 });

    const instances: Array<{
      observed: Element[];
      disconnected: boolean;
      trigger: () => void;
    }> = [];
    const OriginalResizeObserver = globalThis.ResizeObserver;
    class StubResizeObserver {
      observed: Element[] = [];
      disconnected = false;
      callback: ResizeObserverCallback;
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
        instances.push({
          observed: this.observed,
          disconnected: false,
          trigger: () => this.callback([], this as unknown as ResizeObserver),
        });
      }
      observe(target: Element) {
        this.observed.push(target);
      }
      unobserve() {}
      disconnect() {
        this.disconnected = true;
        const entry = instances[instances.length - 1];
        if (entry) entry.disconnected = true;
      }
    }
    globalThis.ResizeObserver = StubResizeObserver as unknown as typeof ResizeObserver;

    try {
      const { rerender } = renderHook(
        ({ active, enabled }: { active: "first" | "second"; enabled: boolean }) => {
          const hook = useSlidingIndicator<HTMLDivElement>({
            enabled,
            resolveTarget: () => (active === "first" ? first : second),
            updateKey: active,
          });
          hook.containerRef.current = container;
          hook.indicatorRef.current = indicator;
          return hook;
        },
        { initialProps: { active: "first", enabled: true } },
      );

      expect(instances.length).toBe(1);
      expect(instances[0]?.observed).toContain(container);
      expect(instances[0]?.observed).toContain(first);

      stubRect(first, { left: 0, top: 0, width: 110, height: 40 });
      instances[0]?.trigger();
      expect(indicator.style.width).toBe("110px");

      rerender({ active: "second", enabled: true });
      expect(instances[0]?.disconnected).toBe(true);
      expect(instances[1]?.observed).toContain(container);
      expect(instances[1]?.observed).toContain(second);

      rerender({ active: "second", enabled: false });
      expect(instances[1]?.disconnected).toBe(true);
      expect(instances.length).toBe(2);
      expect(container.hasAttribute("data-indicator-ready")).toBe(false);
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
      container.remove();
    }
  });

  test("restores CSS transition if cleanup cancels the first-placement frame", () => {
    const container = document.createElement("div");
    const indicator = document.createElement("span");
    const first = document.createElement("button");
    const second = document.createElement("button");
    container.append(indicator, first, second);
    document.body.append(container);

    stubRect(container, { left: 0, top: 0, width: 200, height: 40 });
    stubRect(first, { left: 0, top: 0, width: 80, height: 40 });
    stubRect(second, { left: 80, top: 0, width: 120, height: 40 });

    const originalRaf = globalThis.requestAnimationFrame;
    const originalCancelRaf = globalThis.cancelAnimationFrame;
    const queued = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    globalThis.requestAnimationFrame = (cb) => {
      const id = nextId++;
      queued.set(id, cb);
      return id;
    };
    globalThis.cancelAnimationFrame = (id) => {
      queued.delete(id);
    };

    try {
      const { rerender } = renderHook(
        ({ active }: { active: "first" | "second" }) => {
          const hook = useSlidingIndicator<HTMLDivElement>({
            resolveTarget: () => (active === "first" ? first : second),
            updateKey: active,
          });
          hook.containerRef.current = container;
          hook.indicatorRef.current = indicator;
          return hook;
        },
        { initialProps: { active: "first" } },
      );

      expect(indicator.style.transition).toBe("none");
      rerender({ active: "second" });
      expect(indicator.style.transition).toBe("");
    } finally {
      globalThis.requestAnimationFrame = originalRaf;
      globalThis.cancelAnimationFrame = originalCancelRaf;
      container.remove();
    }
  });
});

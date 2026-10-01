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
});

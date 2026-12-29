import { describe, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { ChartTooltip } from "../parts/ChartTooltip";

describe("ChartTooltip", () => {
  test("keeps the live region empty when there is no data", () => {
    render(<ChartTooltip data={null} />);

    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("renders the title, items, color badge, and announcement", () => {
    render(
      <ChartTooltip
        data={{
          x: 10,
          y: 20,
          title: "Mon",
          items: [{ label: "Value", value: "12", color: "primary" }],
        }}
      />,
    );

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("Mon");
    expect(tooltip.textContent).toContain("Value:");
    expect(tooltip.textContent).toContain("12");

    const badge = tooltip.querySelector(".shin-chart-tooltip-badge");
    expect(badge?.getAttribute("data-color")).toBe("primary");
    expect(screen.getByRole("status").textContent).toBe("Mon, Value: 12");
  });

  test("renders pattern, dashed-line, and marker-shape swatches on tooltip items", () => {
    const { container } = render(
      <ChartTooltip
        data={{
          x: 10,
          y: 20,
          title: "Series",
          items: [
            {
              label: "Hatch",
              value: 12,
              color: "chart-1",
              pattern: 4,
              shape: "square",
            },
            {
              label: "Diamond",
              value: 8,
              color: "chart-2",
              shape: "diamond",
            },
            {
              label: "Line",
              value: 5,
              color: "chart-3",
              dash: "6 4",
            },
          ],
        }}
      />,
    );
    const items = [...container.querySelectorAll(".shin-chart-tooltip-item")];
    expect(items).toHaveLength(3);
    const hatchBadge = items[0]?.querySelector(".shin-chart-tooltip-badge");
    expect(hatchBadge?.getAttribute("data-pattern")).toBe("4");
    expect(hatchBadge?.className).toContain("shin-chart-pattern");
    expect(hatchBadge?.getAttribute("data-shape")).toBe("square");
    const diamondBadge = items[1]?.querySelector(".shin-chart-tooltip-badge");
    expect(diamondBadge?.getAttribute("data-shape")).toBe("diamond");
    const dashBadge = items[2]?.querySelector("svg.shin-chart-tooltip-badge-dash");
    expect(dashBadge).not.toBeNull();
    expect(dashBadge?.querySelector("line")?.getAttribute("stroke-dasharray")).toBe("6 4");
    expect(items[2]?.querySelector("span.shin-chart-tooltip-badge")).toBeNull();
  });

  test("falls back to the reported viewBox coordinates before the stage is measured", () => {
    render(<ChartTooltip data={{ x: 10, y: 20, items: [{ label: "Value", value: 4 }] }} />);

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.style.getPropertyValue("--shin-tooltip-x")).toBe("10px");
    expect(tooltip.style.getPropertyValue("--shin-tooltip-y")).toBe("20px");
  });

  test("clears the surface and announcement when data becomes null", () => {
    const { rerender } = render(
      <ChartTooltip data={{ x: 0, y: 0, title: "Tue", items: [{ label: "Value", value: 1 }] }} />,
    );
    expect(screen.getByRole("tooltip")).toBeDefined();

    rerender(<ChartTooltip data={null} />);

    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("reprojects when the stage resizes while the tooltip stays mounted", async () => {
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    const originalRO = globalThis.ResizeObserver;
    const makeRect = (width: number, height: number): DOMRect =>
      ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width,
        height,
        right: width,
        bottom: height,
        toJSON: () => ({}),
      }) as DOMRect;
    let stageRect = makeRect(400, 200);
    const tooltipRect = makeRect(100, 40);
    const observers: { cb: ResizeObserverCallback; targets: Set<Element> }[] = [];

    class TestResizeObserver {
      private entry: { cb: ResizeObserverCallback; targets: Set<Element> };
      constructor(cb: ResizeObserverCallback) {
        this.entry = { cb, targets: new Set() };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.targets.add(target);
      }
      unobserve(target: Element) {
        this.entry.targets.delete(target);
      }
      disconnect() {
        this.entry.targets.clear();
      }
    }

    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      if (this.classList.contains("stage")) return stageRect;
      if (this.classList.contains("shin-chart-tooltip")) return tooltipRect;
      if (this.tagName.toLowerCase() === "svg") return stageRect;
      return originalRect.call(this);
    };
    globalThis.ResizeObserver = TestResizeObserver as unknown as typeof ResizeObserver;

    const notify = (rect: DOMRect, onlyStage = false) => {
      for (const observer of observers) {
        for (const target of observer.targets) {
          if (onlyStage && !target.classList.contains("stage")) continue;
          const targetRect = target.classList.contains("stage")
            ? stageRect
            : target.classList.contains("shin-chart-tooltip")
              ? tooltipRect
              : rect;
          observer.cb(
            [
              {
                target,
                contentRect: {
                  x: targetRect.left,
                  y: targetRect.top,
                  left: targetRect.left,
                  top: targetRect.top,
                  width: targetRect.width,
                  height: targetRect.height,
                  right: targetRect.right,
                  bottom: targetRect.bottom,
                  toJSON: () => ({}),
                },
              } as ResizeObserverEntry,
            ],
            {} as ResizeObserver,
          );
        }
      }
    };

    try {
      const { container } = render(
        <div className="stage">
          <svg viewBox="0 0 200 100" />
          <ChartTooltip data={{ x: 100, y: 50, title: "Resize", items: [] }} />
        </div>,
      );
      const svg = container.querySelector("svg") as SVGSVGElement;
      Object.defineProperty(svg, "getScreenCTM", { value: undefined, configurable: true });

      await act(async () => {
        notify(stageRect);
      });
      const tooltip = screen.getByRole("tooltip");
      expect(tooltip.style.getPropertyValue("--shin-tooltip-x")).toBe("200px");
      expect(tooltip.style.getPropertyValue("--shin-tooltip-y")).toBe("88px");

      stageRect = makeRect(800, 400);
      await act(async () => {
        notify(stageRect, true);
        await new Promise((resolve) => setTimeout(resolve, 20));
      });

      expect(tooltip.style.getPropertyValue("--shin-tooltip-x")).toBe("400px");
      expect(tooltip.style.getPropertyValue("--shin-tooltip-y")).toBe("188px");
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
      globalThis.ResizeObserver = originalRO;
    }
  });

  test("projects with the fallback math, clamps x, and flips below near the top edge", async () => {
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    const makeRect = (width: number, height: number): DOMRect =>
      ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width,
        height,
        right: width,
        bottom: height,
        toJSON: () => ({}),
      }) as DOMRect;

    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      if (this.classList.contains("stage")) return makeRect(400, 200);
      if (this.classList.contains("shin-chart-tooltip")) return makeRect(100, 40);
      if (this.tagName.toLowerCase() === "svg") return makeRect(400, 200);
      return originalRect.call(this);
    };

    try {
      const { container } = render(
        <div className="stage">
          <svg viewBox="0 0 200 100" />
          <ChartTooltip
            data={{ x: 10, y: 4, title: "Edge", items: [{ label: "Value", value: 1 }] }}
          />
        </div>,
      );
      const svg = container.querySelector("svg") as SVGSVGElement;
      // Force the no-CTM fallback branch even if the test DOM implements it.
      Object.defineProperty(svg, "getScreenCTM", { value: undefined, configurable: true });

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });

      const tooltip = screen.getByRole("tooltip");
      // viewBox 200×100 scaled into a 400×200 stage: x=10 → 20, clamped to 58;
      // y=4 → 8, flipped below the point to 8 + 12 + 40 = 60.
      expect(tooltip.style.getPropertyValue("--shin-tooltip-x")).toBe("58px");
      expect(tooltip.style.getPropertyValue("--shin-tooltip-y")).toBe("60px");
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
    }
  });

  test("reuses cached layout on pointer moves after scrolling", async () => {
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    let top = 400;
    let stageRectReads = 0;
    const makeRect = (width: number, height: number, rectTop: number): DOMRect =>
      ({
        x: 0,
        y: rectTop,
        left: 0,
        top: rectTop,
        width,
        height,
        right: width,
        bottom: rectTop + height,
        toJSON: () => ({}),
      }) as DOMRect;

    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      if (this.classList.contains("stage")) {
        stageRectReads += 1;
        return makeRect(400, 200, top);
      }
      if (this.classList.contains("shin-chart-tooltip")) return makeRect(80, 32, 0);
      return originalRect.call(this);
    };

    try {
      const { container, rerender } = render(
        <div className="stage">
          <svg viewBox="0 0 200 100" />
          <ChartTooltip data={{ x: 20, y: 40, title: "A", items: [] }} />
        </div>,
      );
      const svg = container.querySelector("svg") as SVGSVGElement;
      Object.defineProperty(svg, "getScreenCTM", { value: undefined, configurable: true });

      // Simulate scrolling the page so live rect.top diverges from ResizeObserver bounds.
      top = 250;
      await act(async () => {
        window.dispatchEvent(new Event("scroll"));
      });
      stageRectReads = 0;

      // First hover after scroll reads layout once; subsequent moves reuse cache.
      rerender(
        <div className="stage">
          <svg viewBox="0 0 200 100" />
          <ChartTooltip data={{ x: 40, y: 40, title: "B", items: [] }} />
        </div>,
      );
      rerender(
        <div className="stage">
          <svg viewBox="0 0 200 100" />
          <ChartTooltip data={{ x: 60, y: 40, title: "C", items: [] }} />
        </div>,
      );
      rerender(
        <div className="stage">
          <svg viewBox="0 0 200 100" />
          <ChartTooltip data={{ x: 80, y: 40, title: "D", items: [] }} />
        </div>,
      );

      expect(stageRectReads).toBe(1);
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
    }
  });
});

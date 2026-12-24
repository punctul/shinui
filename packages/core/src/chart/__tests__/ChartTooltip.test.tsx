import { describe, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { ChartTooltip } from "../ChartTooltip";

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
});

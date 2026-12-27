import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { GaugeChart } from "..";

describe("GaugeChart Component", () => {
  test("renders track arc and active fill arc with center content", () => {
    const { container } = render(
      <GaugeChart
        value={78}
        min={0}
        max={100}
        size={200}
        centerContent={<span data-testid="gauge-center">78%</span>}
      />,
    );

    const track = container.querySelector(".shin-gauge-chart-track");
    expect(track).toBeDefined();

    const fill = container.querySelector(".shin-gauge-chart-fill");
    expect(fill).toBeDefined();

    expect(screen.getByTestId("gauge-center")).toBeDefined();
    expect(screen.getByText("78%")).toBeDefined();
  });

  test("aligns threshold ticks to the sweep and keeps them inside the SVG", () => {
    const { container } = render(
      <GaugeChart
        value={50}
        size={200}
        sweepAngle={240}
        thresholds={[
          { value: 0, color: "success" },
          { value: 100, color: "danger" },
        ]}
      />,
    );

    const ticks = container.querySelectorAll(".shin-gauge-chart-threshold-tick");
    expect(ticks).toHaveLength(2);

    const coordinates = [...ticks].flatMap((tick) =>
      ["x1", "y1", "x2", "y2"].map((attr) => Number(tick.getAttribute(attr))),
    );
    for (const coordinate of coordinates) {
      expect(coordinate).toBeGreaterThanOrEqual(0);
      expect(coordinate).toBeLessThanOrEqual(200);
    }

    // 240° sweep starts at 150°, so the min tick sits on the left half and
    // the max tick on the right half — both below the center line.
    const [minTick, maxTick] = ticks;
    expect(Number(minTick?.getAttribute("x1"))).toBeLessThan(40);
    expect(Number(maxTick?.getAttribute("x1"))).toBeGreaterThan(160);
    expect(Number(minTick?.getAttribute("y1"))).toBeGreaterThan(130);
  });

  test("renders threshold ticks by default and hides them when requested", () => {
    const thresholds = [
      { value: 60, color: "success" as const },
      { value: 85, color: "warning" as const },
    ];
    const { container, rerender } = render(<GaugeChart value={78} thresholds={thresholds} />);

    expect(container.querySelectorAll(".shin-gauge-chart-threshold-tick")).toHaveLength(2);

    rerender(<GaugeChart value={78} thresholds={thresholds} showThresholdTicks={false} />);
    expect(container.querySelectorAll(".shin-gauge-chart-threshold-tick")).toHaveLength(0);
  });

  test("applies threshold data-color directly to tick line elements", () => {
    const { container } = render(
      <GaugeChart
        value={50}
        thresholds={[
          { value: 25, color: "success" },
          { value: 75, color: "#ef4444" },
        ]}
      />,
    );

    const ticks = container.querySelectorAll(".shin-gauge-chart-threshold-tick");
    expect(ticks[0]?.getAttribute("data-color")).toBe("success");
    expect(ticks[1]?.getAttribute("data-color")).toBe("custom");
  });

  test("formats gauge values, bounds, thresholds, and aria label with formatValue", () => {
    const { container } = render(
      <GaugeChart
        value={78}
        min={0}
        max={100}
        thresholds={[{ value: 60, color: "success" }]}
        formatValue={(value) => `${value} pts`}
        showDataTable
      />,
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-label")).toBe("Gauge value: 78 pts of 100 pts");
    const table = container.querySelector(".shin-chart-data-table");
    expect(table?.textContent).toContain("78 pts");
    expect(table?.textContent).toContain("0 pts");
    expect(table?.textContent).toContain("100 pts");
    expect(table?.textContent).toContain("60 pts");
  });
});

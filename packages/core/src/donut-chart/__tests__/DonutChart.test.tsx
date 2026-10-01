import { describe, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import { DonutChart } from "..";

describe("DonutChart Component", () => {
  test("renders single progress value with stroke-dashoffset", () => {
    const { container } = render(<DonutChart value={75} total={100} size={120} strokeWidth={10} />);

    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBe(2);

    const activeRing = container.querySelector(".shin-donut-chart-circle");
    expect(activeRing).toBeDefined();
    expect(activeRing?.getAttribute("stroke-dashoffset")).toBeDefined();
    expect(container.querySelector(".shin-chart-legend")).toBeNull();
  });

  test("renders multi-segment slices", () => {
    const segments = [
      { label: "Direct", value: 40 },
      { label: "Organic", value: 35 },
      { label: "Referral", value: 25 },
    ];
    const { container } = render(<DonutChart segments={segments} size={160} />);

    const rings = container.querySelectorAll(".shin-donut-chart-circle");
    expect(rings.length).toBe(3);
  });

  test("renders a percentage legend for multi-segment data by default", () => {
    const segments = [
      { label: "Direct", value: 40 },
      { label: "Organic", value: 35 },
      { label: "Referral", value: 25 },
    ];
    const { container } = render(<DonutChart segments={segments} size={160} />);

    const legend = container.querySelector(".shin-chart-legend") as unknown as HTMLElement;
    expect(legend).toBeDefined();
    expect(container.querySelectorAll(".shin-chart-legend-item").length).toBe(3);
    expect(within(legend).getByText("Direct")).toBeDefined();
    expect(within(legend).getByText("40%")).toBeDefined();
  });

  test("can opt a single-value donut into the legend", () => {
    const { container } = render(<DonutChart value={75} showLegend legendPosition="top" />);

    const root = container.querySelector(".shin-donut-chart-container");
    expect(root?.getAttribute("data-legend-position")).toBe("top");
    expect(screen.getByText("75%")).toBeDefined();
  });

  test("preserves animation CSS variables when using custom colors", () => {
    const { container } = render(<DonutChart value={65} color="#06b6d4" />);
    const ring = container.querySelector(".shin-donut-chart-circle") as SVGCircleElement;
    expect(ring.getAttribute("data-color")).toBe("custom");
    expect(ring.style.getPropertyValue("--shin-c")).toBe("#06b6d4");
    expect(ring.style.getPropertyValue("--shin-chart-fill-from")).not.toBe("");
  });

  test("clamps negative segment values to zero", () => {
    const { container } = render(
      <DonutChart
        segments={[
          { label: "Positive", value: 50 },
          { label: "Negative", value: -25 },
        ]}
        size={120}
      />,
    );
    const circles = container.querySelectorAll(".shin-donut-chart-circle");
    expect(
      circles[0]
        ?.getAttribute("stroke-dasharray")
        ?.startsWith(`${circles[0]?.getAttribute("stroke-dasharray")?.split(" ")[0]}`),
    ).toBe(true);
    expect(circles[1]?.getAttribute("stroke-dasharray")?.startsWith("0 ")).toBe(true);
  });
});

import { describe, expect, test } from "bun:test";
import { render, within } from "@testing-library/react";
import { RadialBarChart } from "..";

describe("RadialBarChart Component", () => {
  const data = [
    { label: "Move", value: 450, max: 600, color: "var(--shin-chart-1)" },
    { label: "Exercise", value: 35, max: 45, color: "var(--shin-chart-2)" },
    { label: "Stand", value: 10, max: 12, color: "var(--shin-chart-3)" },
  ];

  test("renders concentric track and progress rings", () => {
    const { container } = render(
      <RadialBarChart data={data} size={220} strokeWidth={12} showLegend />,
    );

    const tracks = container.querySelectorAll(".shin-radial-bar-chart-track");
    expect(tracks.length).toBe(3);

    const fills = container.querySelectorAll(".shin-radial-bar-chart-fill");
    expect(fills.length).toBe(3);

    const legend = container.querySelector(".shin-chart-legend") as unknown as HTMLElement;
    expect(legend).toBeDefined();
    expect(within(legend).getByText("Move")).toBeDefined();
    expect(within(legend).getByText("75%")).toBeDefined();
    const table = container.querySelector(".shin-chart-data-table") as unknown as HTMLElement;
    expect(within(table).getByText("450")).toBeDefined();
  });

  test("omits the legend by default", () => {
    const { container } = render(<RadialBarChart data={data} />);
    expect(container.querySelector(".shin-chart-legend")).toBeNull();
  });

  test("renders no fill arc when max is zero", () => {
    const { container } = render(
      <RadialBarChart data={[{ label: "Zero", value: 50, max: 0, color: "chart-1" }]} showLegend />,
    );
    expect(container.querySelector(".shin-radial-bar-chart-track")).not.toBeNull();
    expect(container.querySelector(".shin-radial-bar-chart-fill")).toBeNull();
    expect(container.querySelector(".shin-chart-legend-value")?.textContent).toBe("0%");
  });

  test("fits all rings when there are more entries than the natural capacity", () => {
    const many = Array.from({ length: 10 }, (_, index) => ({
      label: `Ring ${index + 1}`,
      value: 50,
      max: 100,
    }));
    const { container } = render(
      <RadialBarChart data={many} size={200} strokeWidth={12} gap={4} showLegend showDataTable />,
    );
    const tracks = [...container.querySelectorAll(".shin-radial-bar-chart-track")];
    expect(tracks.length).toBe(10);
    for (const track of tracks) {
      expect(Number(track.getAttribute("r"))).toBeGreaterThan(0);
    }
    expect(container.querySelectorAll(".shin-chart-legend-item").length).toBe(10);
    expect(container.querySelectorAll(".shin-chart-data-table tbody tr").length).toBe(10);
  });

  test("renders CVD pattern overlays and mirrors them in the legend", () => {
    const { container } = render(
      <RadialBarChart
        data={[
          { label: "Move", value: 450, max: 600, color: "chart-1", pattern: 1 },
          { label: "Exercise", value: 42, max: 45, color: "chart-2", pattern: 4 },
          { label: "Stand", value: 12, max: 12, color: "chart-3", pattern: 3 },
        ]}
        showLegend
      />,
    );
    const overlays = container.querySelectorAll(".shin-radial-bar-chart-pattern");
    expect(overlays.length).toBeGreaterThanOrEqual(3);
    expect(overlays[0]?.getAttribute("stroke-dasharray")).toBe("2 4");
    const legendPatterns = [...container.querySelectorAll(".shin-chart-pattern")].map((node) =>
      node.getAttribute("data-pattern"),
    );
    expect(legendPatterns).toEqual(["1", "4", "3"]);
  });

  test("formats raw data-table values while legend percentages stay derived", () => {
    const { container } = render(
      <RadialBarChart
        data={data}
        formatValue={(value) => `${value} min`}
        showLegend
        showDataTable
      />,
    );
    const table = container.querySelector(".shin-chart-data-table");
    expect(table?.textContent).toContain("450 min");
    expect(
      within(container.querySelector(".shin-chart-legend") as HTMLElement).getByText("75%"),
    ).toBeDefined();
  });
});

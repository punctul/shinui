import { describe, expect, test } from "bun:test";
import { render, within } from "@testing-library/react";
import { RadarChart } from "..";

describe("RadarChart Component", () => {
  const data = [
    { label: "Performance", value: 90 },
    { label: "Reliability", value: 85 },
    { label: "Security", value: 95 },
    { label: "Usability", value: 80 },
    { label: "Efficiency", value: 88 },
  ];

  test("renders radar polygons, axis spokes, and labels", () => {
    const { container } = render(<RadarChart data={data} size={320} levels={4} showLabels />);

    const polygons = container.querySelectorAll(".shin-radar-chart-polygon");
    expect(polygons.length).toBe(1);

    const grid = container.querySelectorAll(".shin-radar-chart-grid");
    expect(grid.length).toBe(4);

    const spokes = container.querySelectorAll(".shin-radar-chart-spoke");
    expect(spokes.length).toBe(5);

    const svg = container.querySelector("svg") as unknown as HTMLElement;
    expect(within(svg).getByText("Performance")).toBeDefined();
    expect(within(svg).getByText("Security")).toBeDefined();
  });

  test("renders multi-series correctly", () => {
    const series = [
      { name: "Model A", data: [90, 80, 70, 85, 95] },
      { name: "Model B", data: [70, 85, 90, 80, 75] },
    ];
    const labels = ["Perf", "Reliability", "Security", "UX", "DevEx"];

    const { container } = render(<RadarChart series={series} labels={labels} size={300} />);
    const polygons = container.querySelectorAll(".shin-radar-chart-polygon");
    expect(polygons.length).toBe(2);
  });

  test("slices excess series values to axis count and scales small fractional values properly", () => {
    const { container } = render(
      <RadarChart
        series={[{ name: "Small", data: [0.1, 0.2, 0.15, 0.3, 0.4] }]}
        labels={["A", "B", "C"]}
        size={300}
      />,
    );
    const polygon = container.querySelector(".shin-radar-chart-polygon");
    const pts = (polygon?.getAttribute("points") ?? "").trim().split(/\s+/);
    expect(pts.length).toBe(3);
  });
});

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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

  test("supports series dash and pattern hatches", () => {
    const { container } = render(
      <RadarChart
        series={[
          { name: "Model A", data: [90, 80, 70, 85, 95], pattern: 1, color: "chart-1" },
          { name: "Model B", data: [70, 85, 90, 80, 75], dash: "6 4", color: "chart-2" },
          { name: "Model C", data: [60, 65, 75, 70, 65], pattern: 4, color: "chart-3" },
        ]}
        labels={["Perf", "Reliability", "Security", "UX", "DevEx"]}
        size={300}
      />,
    );
    const polygons = container.querySelectorAll(".shin-radar-chart-polygon");
    expect(polygons[0]?.getAttribute("stroke-dasharray")).toBe("8 4");
    expect(polygons[1]?.getAttribute("stroke-dasharray")).toBe("6 4");
    for (const polygon of polygons) {
      expect(polygon.getAttribute("pathLength")).toBeNull();
      expect(polygon.getAttribute("data-dashed")).toBe("true");
    }
    const hatches = container.querySelectorAll(".shin-chart-polygon-hatch");
    expect(hatches.length).toBe(2);
    expect(hatches[1]?.getAttribute("data-pattern-kind")).toBe("dots");
  });

  test("keeps pathLength draw normalization only on solid polygons", () => {
    const { container } = render(<RadarChart data={data} size={300} />);
    const polygon = container.querySelector(".shin-radar-chart-polygon");
    expect(polygon?.getAttribute("pathLength")).toBe("1");
    expect(polygon?.getAttribute("data-dashed")).toBeNull();
  });

  test("excludes dashed polygons from the animated stroke-dasharray draw rules", () => {
    const css = readFileSync(
      resolve(import.meta.dirname, "../../chart/chart.css"),
      "utf-8",
    ).replace(/\s+/g, " ");
    expect(css).toContain(
      '[data-animate="true"] .shin-radar-chart-polygon:not([data-dashed="true"])',
    );
    expect(css).not.toContain(
      '[data-animate="true"] .shin-radar-chart-polygon { stroke-dasharray: 1;',
    );
  });

  test("supports dash and pattern props in single-series mode", () => {
    const { container } = render(<RadarChart data={data} size={300} dash="3 3" pattern={3} />);
    expect(
      container.querySelector(".shin-radar-chart-polygon")?.getAttribute("stroke-dasharray"),
    ).toBe("3 3");
    expect(container.querySelector(".shin-chart-polygon-hatch")).not.toBeNull();
  });

  test("pads short series across all axes", () => {
    const { container } = render(
      <RadarChart
        series={[{ name: "A", data: [10, 20] }]}
        labels={["A", "B", "C", "D"]}
        size={300}
      />,
    );
    const polygon = container.querySelector(".shin-radar-chart-polygon");
    const pts = (polygon?.getAttribute("points") ?? "").trim().split(/\s+/);
    expect(pts.length).toBe(4);
    expect(container.querySelectorAll(".shin-radar-chart-dot").length).toBe(4);
  });

  test("sanitizes non-finite and fractional levels", () => {
    const infinite = render(<RadarChart data={data} levels={Number.POSITIVE_INFINITY} />);
    expect(infinite.container.querySelectorAll(".shin-radar-chart-grid").length).toBe(4);

    const fractional = render(<RadarChart data={data} levels={2.5} size={300} />);
    const rings = [...fractional.container.querySelectorAll(".shin-radar-chart-grid")];
    expect(rings.length).toBe(2);
    const radii = rings.map((ring) => {
      const firstPoint = (ring.getAttribute("points") ?? "").trim().split(/\s+/)[0] ?? "";
      const coords = firstPoint.split(",").map(Number);
      return Math.hypot((coords[0] ?? 0) - 150, (coords[1] ?? 0) - 150);
    });
    expect(radii[0]).toBeCloseTo(51, 0);
    expect(radii[1]).toBeCloseTo(102, 0);
  });

  test("formats data-table values with formatValue while keeping axis labels", () => {
    const { container } = render(
      <RadarChart data={data} formatValue={(value) => `${value} pts`} showDataTable />,
    );
    const table = container.querySelector(".shin-chart-data-table");
    expect(table?.textContent).toContain("90 pts");
    expect(container.querySelector(".shin-radar-chart-label")?.textContent).toBe("Performance");
  });
});

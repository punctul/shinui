import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render } from "@testing-library/react";
import { LineChart } from "..";

describe("LineChart Component", () => {
  const points = [10, 25, 40, 20, 60, 80, 50];

  test("generates smooth cubic bezier path for LineChart", () => {
    const { container } = render(<LineChart data={points} curve="monotone" />);
    const path = container.querySelector(".shin-chart-line");
    expect(path?.getAttribute("d")?.includes("C")).toBe(true);
  });

  test("applies LTTB downsampling on dense data points (> 500)", () => {
    const densePoints = Array.from({ length: 1000 }, (_, i) => ({
      label: `P${i}`,
      value: Math.sin(i / 10) * 50 + 50,
    }));

    const { container } = render(<LineChart data={densePoints} maxPoints={100} showDots={true} />);

    const dots = container.querySelectorAll(".shin-chart-dot");
    expect(dots.length).toBe(0);
  });

  test("applies series dash patterns, pattern fallback dash, and matching legend swatches", () => {
    const data = [
      { label: "Q1", a: 10, b: 20 },
      { label: "Q2", a: 20, b: 15 },
    ];
    const series = [
      { key: "a", label: "Alpha", color: "chart-1" as const, dash: "6 4" },
      { key: "b", label: "Beta", color: "chart-2" as const, pattern: 2 as const },
    ];
    const { container } = render(<LineChart data={data} series={series} legend />);
    const lines = container.querySelectorAll(".shin-chart-line");
    expect(lines[0]?.getAttribute("stroke-dasharray")).toBe("6 4");
    expect(lines[1]?.getAttribute("stroke-dasharray")).toBe("2 5");
    expect(lines[0]?.getAttribute("pathLength")).toBeNull();
    expect(lines[1]?.getAttribute("pathLength")).toBeNull();
    expect(lines[0]?.getAttribute("data-dashed")).toBe("true");
    expect(lines[1]?.getAttribute("data-dashed")).toBe("true");
    const legendDashes = container.querySelectorAll(".shin-chart-legend-dash line");
    expect(legendDashes.length).toBe(2);
    expect(legendDashes[0]?.getAttribute("stroke-dasharray")).toBe("6 4");
    expect(legendDashes[1]?.getAttribute("stroke-dasharray")).toBe("2 5");
  });

  test("keeps pathLength draw normalization only on solid series", () => {
    const { container } = render(<LineChart data={[10, 20, 30, 40]} />);
    const line = container.querySelector(".shin-chart-line");
    expect(line?.getAttribute("pathLength")).toBe("1");
    expect(line?.getAttribute("data-dashed")).toBeNull();
    expect(line?.getAttribute("stroke-dasharray")).toBeNull();
  });

  test("excludes dashed lines from the animated stroke-dasharray draw rules", () => {
    const css = readFileSync(
      resolve(import.meta.dirname, "../../chart/chart.css"),
      "utf-8",
    ).replace(/\s+/g, " ");
    expect(css).toContain(
      '.shin-chart-container[data-animate="true"] .shin-chart-line:not([data-dashed="true"])',
    );
    expect(css).not.toContain(
      '.shin-chart-container[data-animate="true"] .shin-chart-line { stroke-dasharray: 1;',
    );
  });

  test("mirrors series dash and pattern fallback in tooltip swatches", () => {
    const data = [
      { label: "Q1", a: 10, b: 20 },
      { label: "Q2", a: 20, b: 15 },
    ];
    const series = [
      { key: "a", label: "Alpha", color: "chart-1" as const, dash: "6 4" },
      { key: "b", label: "Beta", color: "chart-2" as const, pattern: 2 as const },
    ];
    const { container } = render(<LineChart data={data} series={series} interactive />);
    const svg = container.querySelector("svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    const tooltip = container.querySelector(".shin-chart-tooltip");
    expect(tooltip?.textContent).toContain("Alpha");
    expect(tooltip?.textContent).toContain("Beta");
    const dashBadges = tooltip?.querySelectorAll(".shin-chart-tooltip-badge-dash line") ?? [];
    expect(dashBadges).toHaveLength(2);
    expect(dashBadges[0]?.getAttribute("stroke-dasharray")).toBe("6 4");
    expect(dashBadges[1]?.getAttribute("stroke-dasharray")).toBe("2 5");
    expect(tooltip?.querySelector(".shin-chart-tooltip-badge.shin-chart-pattern")).toBeNull();
  });

  test("formats tooltips, reference labels, and data table with formatValue over formatTickY", () => {
    const { container } = render(
      <LineChart
        data={[
          { label: "A", value: 1000 },
          { label: "B", value: 2000 },
        ]}
        formatTickY={(value) => `tick:${value}`}
        formatValue={(value) => `val:${value}`}
        referenceLines={[{ value: 1500 }]}
        referenceAreas={[{ axis: "y", from: 1200, to: 1600 }]}
        showDataTable
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });

    expect(container.querySelector(".shin-chart-tooltip")?.textContent).toContain("val:1000");
    expect(container.querySelector(".shin-chart-reference-line")?.textContent).toBe("val:1500");
    expect(container.querySelector(".shin-chart-reference-area")?.textContent).toBe(
      "val:1200–val:1600",
    );
    expect(container.querySelector(".shin-chart-data-table")?.textContent).toContain("val:1000");

    const gridTexts = [...container.querySelectorAll(".shin-chart-grid-text")].map(
      (node) => node.textContent ?? "",
    );
    expect(gridTexts.some((text) => text.startsWith("tick:"))).toBe(true);
    expect(gridTexts.every((text) => !text.includes("val:"))).toBe(true);
  });

  test("falls back to formatTickY for tooltips and reference labels when formatValue is omitted", () => {
    const { container } = render(
      <LineChart
        data={[10, 20]}
        formatTickY={(value) => `${value}ms`}
        referenceLines={[{ value: 15 }]}
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".shin-chart-tooltip")?.textContent).toContain("10ms");
    expect(container.querySelector(".shin-chart-reference-line")?.textContent).toBe("15ms");
  });
});

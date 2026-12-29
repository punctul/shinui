import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { ChartDataTable } from "../../chart/parts/ChartDataTable";
import { ScatterChart } from "..";

describe("ScatterChart Component", () => {
  const data = [
    { x: 10, y: 20, z: 5, label: "Point A" },
    { x: 25, y: 50, z: 8, label: "Point B" },
    { x: 40, y: 90, z: 12, label: "Point C" },
  ];

  test("renders scatter bubble points", () => {
    const { container } = render(<ScatterChart data={data} width={400} height={200} />);

    const dots = container.querySelectorAll(".shin-scatter-chart-dot");
    expect(dots.length).toBe(3);
  });

  test("supports marker shapes and CVD pattern fills per series", () => {
    const { container } = render(
      <ScatterChart
        data={[
          { x: 1, y: 2, z: 5, series: "circle" },
          { x: 3, y: 4, z: 10, series: "square" },
          { x: 5, y: 6, z: 8, series: "diamond" },
          { x: 7, y: 8, series: "diamond", shape: "square" },
        ]}
        series={[
          { key: "circle", label: "Circle", color: "chart-1", pattern: 1 },
          { key: "square", label: "Square", color: "chart-2", shape: "square", pattern: 4 },
          { key: "diamond", label: "Diamond", color: "chart-3", shape: "diamond" },
        ]}
        width={400}
        height={200}
        legend
      />,
    );
    const dots = [...container.querySelectorAll(".shin-scatter-chart-dot")];
    expect(dots.map((dot) => dot.tagName.toLowerCase())).toEqual([
      "circle",
      "rect",
      "path",
      "rect",
    ]);
    expect(dots[0]?.getAttribute("data-pattern")).toBe("1");
    expect(dots[1]?.getAttribute("data-pattern")).toBe("4");
    expect(dots[0]?.getAttribute("fill") ?? "").toBe("");
    // Pattern defs follow the shared tile geometry and adaptive ink.
    expect(container.querySelector("pattern[width='7']")).not.toBeNull();
    expect(container.querySelector("pattern[width='8'] circle")?.getAttribute("r")).toBe("1.25");
    expect(container.querySelectorAll(".shin-chart-pattern").length).toBe(2);
    const patternDot = container.querySelector(".shin-scatter-chart-dot[data-pattern='4']");
    expect(patternDot?.getAttribute("style") ?? "").toContain("url(#");
  });

  test("supports top-level shape and pattern defaults", () => {
    const { container } = render(
      <ScatterChart data={data} width={400} height={200} shape="diamond" pattern={2} />,
    );
    const dots = [...container.querySelectorAll(".shin-scatter-chart-dot")];
    expect(dots.every((dot) => dot.tagName.toLowerCase() === "path")).toBe(true);
    expect(
      container.querySelectorAll("pattern[width='7'] rect")[1]?.getAttribute("fill"),
    ).toContain("oklch(from");
    expect((dots[0]?.getAttribute("style") ?? "").includes("url(#")).toBe(true);
  });

  test("encodes bubble magnitude by area by default", () => {
    const { container } = render(
      <ScatterChart
        data={[{ x: 0, y: 0, z: 25 }]}
        pointRadius={4}
        maxBubbleRadius={18}
        width={400}
        height={200}
      />,
    );

    const dot = container.querySelector(".shin-scatter-chart-dot");
    // sqrt(25 / 25) * 18 = 18
    expect(dot?.getAttribute("r")).toBe("18");
  });

  test("supports radius bubble scaling", () => {
    const { container } = render(
      <ScatterChart
        data={[{ x: 0, y: 0, z: 25 }]}
        pointRadius={4}
        maxBubbleRadius={18}
        bubbleScale="radius"
        width={400}
        height={200}
      />,
    );

    const dot = container.querySelector(".shin-scatter-chart-dot");
    // max(4, (25 / 25) * 18) = 18
    expect(dot?.getAttribute("r")).toBe("18");
  });

  test("renders X/Y tick labels and axis titles", () => {
    const { container } = render(
      <ScatterChart
        data={data}
        xLabel="Memory footprint"
        yLabel="Speed score"
        showLabelsX
        width={400}
        height={200}
      />,
    );

    const axisLabels = [...container.querySelectorAll(".shin-scatter-chart-axis-label")].map(
      (node) => node.textContent,
    );
    expect(axisLabels).toEqual(["Memory footprint", "Speed score"]);
    expect(container.querySelectorAll(".shin-chart-grid-text").length).toBeGreaterThanOrEqual(6);
  });

  test("renders series and size legends", () => {
    const { container } = render(
      <ScatterChart
        data={[
          { x: 1, y: 2, z: 5, series: "react" },
          { x: 3, y: 4, z: 10, series: "vue" },
        ]}
        series={[
          { key: "react", label: "React", color: "chart-1" },
          { key: "vue", label: "Vue", color: "chart-2" },
        ]}
        legend
        sizeLegend
        width={400}
        height={200}
      />,
    );

    const legend = container.querySelector(".shin-chart-legend") as unknown as HTMLElement;
    expect(legend).toBeDefined();
    expect(legend.querySelectorAll(".shin-chart-legend-item").length).toBe(2);
    expect(legend.textContent).toContain("React");
    expect(container.querySelectorAll(".shin-scatter-chart-size-legend-item").length).toBe(3);
  });

  test("mirrors marker shapes in the legend and series swatch in the tooltip", () => {
    const { container } = render(
      <ScatterChart
        data={[{ x: 1, y: 2, z: 5, series: "square", color: "chart-1" }]}
        series={[
          { key: "square", label: "Square series", color: "chart-1", shape: "square", pattern: 4 },
        ]}
        legend
        width={400}
        height={200}
      />,
    );
    const indicator = container.querySelector(".shin-chart-legend-indicator");
    expect(indicator?.getAttribute("data-shape")).toBe("square");
    expect(indicator?.getAttribute("data-pattern")).toBe("4");

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    const tooltip = container.querySelector(".shin-chart-tooltip");
    expect(tooltip?.textContent).toContain("Series:");
    expect(tooltip?.textContent).toContain("Square series");
    const badge = tooltip?.querySelector(".shin-chart-tooltip-badge");
    expect(badge?.getAttribute("data-shape")).toBe("square");
    expect(badge?.getAttribute("data-pattern")).toBe("4");
    expect(badge?.getAttribute("data-color")).toBe("chart-1");
  });

  test("samples large datasets before rendering", () => {
    const largeData = Array.from({ length: 100 }, (_, index) => ({ x: index, y: index }));
    const { container } = render(
      <ScatterChart data={largeData} maxPoints={10} width={400} height={200} />,
    );

    expect(container.querySelectorAll(".shin-scatter-chart-dot").length).toBe(10);
  });

  test("supports keyboard navigation and clears the tooltip on blur", () => {
    const { container } = render(<ScatterChart data={data} width={400} height={200} />);
    const svg = container.querySelector("svg") as SVGSVGElement;

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("Point A");

    fireEvent.blur(svg);
    expect(container.querySelector(".shin-chart-tooltip-title")).toBeNull();
  });

  test("refreshes the hovered tooltip when data updates under the pointer", () => {
    const { container, rerender } = render(
      <ScatterChart
        data={[
          { x: 1, y: 2, label: "Before" },
          { x: 3, y: 4, label: "Other" },
        ]}
        width={400}
        height={200}
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("Before");

    rerender(
      <ScatterChart
        data={[
          { x: 10, y: 20, label: "After" },
          { x: 30, y: 40, label: "Other" },
        ]}
        width={400}
        height={200}
      />,
    );

    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("After");
    expect(container.querySelector(".shin-chart-tooltip")?.textContent).toContain("20");
  });

  test("keeps the hidden data table columns stable across hover re-renders", () => {
    const tableMemo = ChartDataTable as unknown as {
      type: (props: Parameters<typeof ChartDataTable>[0]) => unknown;
    };
    const originalType = tableMemo.type;
    let renders = 0;
    tableMemo.type = (props) => {
      renders += 1;
      return originalType(props);
    };
    try {
      const { container } = render(<ScatterChart data={data} width={400} height={200} />);
      expect(renders).toBe(1);

      const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
      fireEvent.keyDown(svg, { key: "ArrowRight" });

      expect(container.querySelector(".shin-chart-tooltip")).not.toBeNull();
      expect(renders).toBe(1);
    } finally {
      tableMemo.type = originalType;
    }
  });

  test("renders loading, error, and empty placeholders", () => {
    const { rerender } = render(<ScatterChart data={data} loading />);
    expect(screen.getByText("Loading…")).toBeDefined();

    rerender(<ScatterChart data={data} error="Unable to load" />);
    expect(screen.getByText("Unable to load")).toBeDefined();

    rerender(<ScatterChart data={[]} />);
    expect(screen.getByText("No data available")).toBeDefined();
  });

  test("preserves custom point stagger and size-legend dot dimensions", () => {
    const { container } = render(
      <ScatterChart
        data={[
          { x: 1, y: 2, z: 5 },
          { x: 3, y: 4, z: 10 },
        ]}
        color="#ec4899"
        sizeLegend
      />,
    );

    const dots = container.querySelectorAll(".shin-scatter-chart-dot");
    expect(dots[1]?.getAttribute("data-color")).toBe("custom");
    expect((dots[1] as SVGCircleElement).style.getPropertyValue("--shin-stagger")).toBe("1");

    const sizeDot = container.querySelector(".shin-scatter-chart-size-legend-dot") as HTMLElement;
    expect(sizeDot.style.width).not.toBe("");
    expect(sizeDot.style.getPropertyValue("--shin-c")).toBe("#ec4899");
  });

  test("formats tooltip coordinates, size legend, and data table with formatValue", () => {
    const { container } = render(
      <ScatterChart
        data={[{ x: 1000, y: 2000, z: 3000 }]}
        formatTickX={(value) => `tx:${value}`}
        formatTickY={(value) => `ty:${value}`}
        formatValue={(value) => `${value} u`}
        sizeLegend
        showDataTable
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });

    const tooltip = container.querySelector(".shin-chart-tooltip");
    expect(tooltip?.querySelector(".shin-chart-tooltip-title")?.textContent).toBe(
      "Point (1000 u, 2000 u)",
    );
    expect(tooltip?.textContent).toContain("1000 u");
    expect(tooltip?.textContent).toContain("2000 u");
    expect(tooltip?.textContent).toContain("3000 u");

    const sizeLegendTexts = [
      ...container.querySelectorAll(".shin-scatter-chart-size-legend-item"),
    ].map((node) => node.textContent ?? "");
    expect(sizeLegendTexts.every((text) => text.endsWith(" u"))).toBe(true);
    expect(container.querySelector(".shin-chart-data-table")?.textContent).toContain("1000 u");

    const gridTexts = [...container.querySelectorAll(".shin-chart-grid-text")].map(
      (node) => node.textContent ?? "",
    );
    expect(gridTexts.every((text) => !text.endsWith(" u"))).toBe(true);
  });

  test("preserves per-series pattern ids when a chart-level pattern is set", () => {
    const { container } = render(
      <ScatterChart
        data={[
          { x: 1, y: 2, series: "a" },
          { x: 3, y: 4, series: "b" },
          { x: 5, y: 6, series: "b", color: "danger" },
        ]}
        series={[
          { key: "a", label: "Alpha", color: "chart-1" },
          { key: "b", label: "Beta", color: "chart-2" },
        ]}
        pattern={1}
      />,
    );
    const dots = [...container.querySelectorAll(".shin-scatter-chart-dot")];
    expect(dots[0]?.getAttribute("style")).toContain("-s0-p1");
    expect(dots[1]?.getAttribute("style")).toContain("-s1-p1");
    expect(dots[2]?.getAttribute("style") ?? "").not.toContain("url(");
  });
});

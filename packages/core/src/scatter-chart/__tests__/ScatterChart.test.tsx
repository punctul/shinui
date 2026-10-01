import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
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
});

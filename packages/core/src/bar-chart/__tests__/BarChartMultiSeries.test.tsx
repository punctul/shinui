import { describe, expect, test } from "bun:test";
import { fireEvent, render } from "@testing-library/react";
import { BarChart } from "../BarChart";

describe("<BarChart /> Multi-Series (Grouped & Stacked)", () => {
  const multiSeriesData = [
    { month: "Q1", sales: 100, expenses: 60 },
    { month: "Q2", sales: 150, expenses: 90 },
  ];

  const series = [
    { key: "sales", label: "Sales", color: "#3b82f6" },
    { key: "expenses", label: "Expenses", color: "#ef4444" },
  ];

  test("renders grouped bars when barMode is 'grouped'", () => {
    const { container } = render(
      <BarChart
        data={multiSeriesData}
        series={series}
        barMode="grouped"
        width={400}
        height={200}
        legend={true}
      />,
    );

    // 2 rows * 2 series = 4 bars
    const bars = container.querySelectorAll("rect.shin-bar-chart-bar");
    expect(bars.length).toBe(4);

    const seriesGroups = container.querySelectorAll("g.shin-chart-series");
    expect(seriesGroups.length).toBe(2);
    expect(seriesGroups[0]?.getAttribute("data-color")).toBe("custom");
    expect((seriesGroups[0] as unknown as SVGGElement).style.getPropertyValue("--shin-c")).toBe(
      "#3b82f6",
    );
    expect(seriesGroups[1]?.getAttribute("data-color")).toBe("custom");
    expect((seriesGroups[1] as unknown as SVGGElement).style.getPropertyValue("--shin-c")).toBe(
      "#ef4444",
    );

    const legendItems = container.querySelectorAll(".shin-chart-legend-li > button");
    expect(legendItems.length).toBe(2);
  });

  test("renders stacked bars when barMode is 'stacked'", () => {
    const { container } = render(
      <BarChart
        data={multiSeriesData}
        series={series}
        barMode="stacked"
        width={400}
        height={200}
      />,
    );

    const bars = container.querySelectorAll("rect.shin-bar-chart-bar");
    expect(bars.length).toBe(4);

    // Every stacked segment is rounded, not just the last series in the stack.
    bars.forEach((bar) => {
      expect(bar.getAttribute("rx")).toBe("4");
    });
  });
});

describe("<BarChart /> horizontal layout", () => {
  test("renders horizontal bars and does not leak the layout prop to <svg>", () => {
    const { container } = render(
      <BarChart data={[10, 20, 30]} layout="horizontal" width={400} height={200} />,
    );

    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("layout")).toBeNull();

    const bars = container.querySelectorAll("rect.shin-bar-chart-bar");
    expect(bars.length).toBe(3);

    const first = bars[0]!;
    const second = bars[1]!;
    // Horizontal bars are wider than they are tall, and the larger value is wider.
    expect(Number(first.getAttribute("width"))).toBeGreaterThan(
      Number(first.getAttribute("height")),
    );
    expect(Number(second.getAttribute("width"))).toBeGreaterThan(
      Number(first.getAttribute("width")),
    );
    // Categories advance vertically (different y).
    expect(first.getAttribute("y")).not.toBe(second.getAttribute("y"));
  });
});

describe("<BarChart /> dense category axis", () => {
  test("samples bars above maxPoints instead of rendering one node per row", () => {
    const { container } = render(
      <BarChart data={Array.from({ length: 2_000 }, (_, index) => index)} maxPoints={100} />,
    );

    expect(container.querySelectorAll("rect.shin-bar-chart-bar").length).toBe(100);
  });

  test("caps the default rendering budget at 500 bars", () => {
    const { container } = render(
      <BarChart data={Array.from({ length: 800 }, (_, index) => index)} />,
    );

    expect(container.querySelectorAll("rect.shin-bar-chart-bar").length).toBe(500);
  });

  test("preserves original series colors when toggling earlier series off", () => {
    const { container } = render(
      <BarChart
        data={[
          { month: "Q1", a: 10, b: 20 },
          { month: "Q2", a: 30, b: 40 },
        ]}
        series={[
          { key: "a", label: "Series A" },
          { key: "b", label: "Series B" },
        ]}
        legend
      />,
    );

    const toggles = container.querySelectorAll(".shin-chart-legend-li > button");
    fireEvent.click(toggles[0]!);

    const remainingSeriesGroup = container.querySelector("g.shin-chart-series");
    expect(remainingSeriesGroup?.getAttribute("data-color")).toBe("chart-2");
  });

  test("navigates horizontal bars with ArrowDown/ArrowUp", () => {
    const { container } = render(
      <BarChart
        data={[
          { label: "Alpha", value: 10 },
          { label: "Beta", value: 20 },
        ]}
        layout="horizontal"
        interactive
      />,
    );

    const svg = container.querySelector("svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowDown" });
    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("Alpha");
    fireEvent.keyDown(svg, { key: "ArrowDown" });
    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("Beta");
  });
});

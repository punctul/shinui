import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { LineChart } from "../LineChart";

describe("<LineChart /> Multi-Series & Enhancements", () => {
  const multiSeriesData = [
    { month: "Jan", desktop: 180, mobile: 80 },
    { month: "Feb", desktop: 300, mobile: 200 },
    { month: "Mar", desktop: 240, mobile: 160 },
  ];

  const series = [
    { key: "desktop", label: "Desktop", color: "#3b82f6" },
    { key: "mobile", label: "Mobile", color: "#10b981" },
  ];

  test("renders multiple spline paths when series prop is provided", () => {
    const { container } = render(
      <LineChart data={multiSeriesData} series={series} width={400} height={200} legend={true} />,
    );

    const paths = container.querySelectorAll("path.shin-chart-line");
    expect(paths.length).toBe(2);

    const desktopGroup = paths[0]!.closest("g.shin-chart-series") as SVGGElement;
    expect(desktopGroup.getAttribute("data-color")).toBe("custom");
    expect(desktopGroup.style.getPropertyValue("--shin-c")).toBe("#3b82f6");

    const mobileGroup = paths[1]!.closest("g.shin-chart-series") as SVGGElement;
    expect(mobileGroup.getAttribute("data-color")).toBe("custom");
    expect(mobileGroup.style.getPropertyValue("--shin-c")).toBe("#10b981");

    // Legend rendered
    const legendItems = container.querySelectorAll(".shin-chart-legend-li > button");
    expect(legendItems.length).toBe(2);
  });

  test("renders ChartGrid lines", () => {
    const { container } = render(
      <LineChart data={multiSeriesData} series={series} width={400} height={200} showGrid={true} />,
    );

    const grid = container.querySelector(".shin-chart-grid");
    expect(grid).toBeTruthy();

    const gridLines = container.querySelectorAll(".shin-chart-grid-line");
    expect(gridLines.length).toBeGreaterThan(0);
  });
});

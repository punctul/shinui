import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { BoxPlotChart } from "..";

const data = [
  { label: "Control", values: [1, 2, 3, 4, 5] },
  { label: "Variant", values: [10, 12, 14, 16, 18] },
];

describe("BoxPlotChart Component", () => {
  test("renders one series group and box per category with stats", () => {
    const { container } = render(<BoxPlotChart data={data} />);

    expect(container.querySelectorAll("g.shin-chart-series").length).toBe(data.length);
    expect(container.querySelectorAll(".shin-box-plot-chart-box").length).toBe(data.length);
    expect(container.querySelectorAll(".shin-box-plot-chart-median").length).toBe(data.length);
  });

  test("drops categories without finite observations", () => {
    const { container } = render(
      <BoxPlotChart
        data={[...data, { label: "Empty", values: [] }, { label: "NaN", values: [Number.NaN] }]}
      />,
    );

    expect(container.querySelectorAll(".shin-box-plot-chart-box").length).toBe(data.length);
  });

  test("renders one outlier circle per Tukey outlier", () => {
    const { container } = render(
      <BoxPlotChart data={[{ label: "Latency", values: [1, 2, 3, 4, 100] }]} />,
    );

    expect(container.querySelectorAll(".shin-box-plot-chart-outlier").length).toBe(1);
  });

  test("hides Y gridlines and labels when showGrid is false", () => {
    const { container } = render(<BoxPlotChart data={data} showGrid={false} />);
    expect(container.querySelectorAll(".shin-chart-grid-line")).toHaveLength(0);
    expect(container.querySelectorAll(".shin-chart-grid-text")).toHaveLength(0);
  });

  test("keeps hidden outliers out of the value domain", () => {
    const sample = [{ label: "Latency", values: [1, 2, 3, 4, 100] }];
    const shown = render(<BoxPlotChart data={sample} />);
    expect(shown.container.querySelectorAll(".shin-box-plot-chart-outlier")).toHaveLength(1);
    const hidden = render(<BoxPlotChart data={sample} showOutliers={false} />);
    expect(hidden.container.querySelectorAll(".shin-box-plot-chart-outlier")).toHaveLength(0);
    const whiskerShown = shown.container.querySelector(".shin-box-plot-chart-whisker");
    const whiskerHidden = hidden.container.querySelector(".shin-box-plot-chart-whisker");
    expect(Number(whiskerShown?.getAttribute("y2"))).toBeGreaterThan(150);
    expect(Number(whiskerHidden?.getAttribute("y2"))).toBeLessThan(40);
  });

  test("renders the empty state when no category has stats", () => {
    const { container } = render(<BoxPlotChart data={[{ label: "Empty", values: [] }]} />);

    expect(container.querySelector(".shin-chart-state")).toBeDefined();
    expect(container.querySelector(".shin-box-plot-chart-box")).toBeNull();
    expect(container.textContent).toContain("No data available");
  });

  test("honors a native aria-label and keeps the default otherwise", () => {
    const custom = render(<BoxPlotChart data={data} aria-label="Latency spread" />);
    expect(custom.container.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Latency spread",
    );
    const fallback = render(<BoxPlotChart data={data} />);
    expect(fallback.container.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Box plot chart",
    );
  });

  test("mirrors the five-number summary in the data table", () => {
    const { container } = render(<BoxPlotChart data={data} showDataTable />);

    const table = container.querySelector(".shin-chart-data-table");
    const rows = container.querySelectorAll(".shin-chart-data-table tbody tr");
    expect(rows.length).toBe(data.length);
    expect(table?.textContent).toContain("Control");
    expect(rows[0]?.textContent).toContain("Control");
    expect(rows[0]?.querySelectorAll("td").length).toBe(5);
  });

  test("defaults to plain string values and honors formatValue in titles and table", () => {
    const big = [{ label: "Big", values: [1000, 1200, 1400, 1600, 1800] }];
    const plain = render(<BoxPlotChart data={big} showDataTable />);
    const plainTitle = plain.container.querySelector(".shin-box-plot-chart-box title")?.textContent;
    expect(plainTitle).toContain("min 1000");
    expect(plainTitle).not.toContain("1,000");
    const plainTable = plain.container.querySelector(".shin-chart-data-table")?.textContent ?? "";
    expect(plainTable).toContain("1000");
    expect(plainTable).not.toContain("1,000");

    const custom = render(
      <BoxPlotChart data={big} formatValue={(value) => `$${value}`} showDataTable />,
    );
    expect(custom.container.querySelector(".shin-box-plot-chart-box title")?.textContent).toContain(
      "min $1000",
    );
    expect(custom.container.querySelector(".shin-chart-data-table")?.textContent).toContain(
      "$1000",
    );
  });
});

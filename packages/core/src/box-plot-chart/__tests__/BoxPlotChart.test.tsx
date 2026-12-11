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

  test("renders the empty state when no category has stats", () => {
    const { container } = render(<BoxPlotChart data={[{ label: "Empty", values: [] }]} />);

    expect(container.querySelector(".shin-chart-state")).toBeDefined();
    expect(container.querySelector(".shin-box-plot-chart-box")).toBeNull();
    expect(container.textContent).toContain("No data available");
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
});

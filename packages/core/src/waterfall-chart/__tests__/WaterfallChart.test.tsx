import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { WaterfallChart } from "..";

const data = [
  { label: "Revenue", value: 120 },
  { label: "Costs", value: -45 },
  { label: "Tax", value: -15 },
  { label: "Profit", value: 30 },
];

describe("WaterfallChart Component", () => {
  test("renders one bar per step and mirrors them in the data table", () => {
    const { container } = render(<WaterfallChart data={data} showDataTable />);

    const bars = container.querySelectorAll(".shin-waterfall-chart-bar");
    expect(bars.length).toBe(data.length);

    const rows = container.querySelectorAll(".shin-chart-data-table tbody tr");
    expect(rows.length).toBe(data.length);
    expect(rows[1]?.textContent).toContain("Costs");
    expect(rows[1]?.textContent).toContain("-45");
  });

  test("marks the bar direction from the sign of each delta", () => {
    const { container } = render(<WaterfallChart data={data} />);

    const directions = Array.from(container.querySelectorAll(".shin-waterfall-chart-bar")).map(
      (bar) => bar.getAttribute("data-direction"),
    );
    expect(directions).toEqual(["increase", "decrease", "decrease", "increase"]);
  });

  test("renders the empty state when there is no data", () => {
    const { container } = render(<WaterfallChart data={[]} />);

    expect(container.querySelector(".shin-chart-state")).toBeDefined();
    expect(container.querySelector(".shin-waterfall-chart-bar")).toBeNull();
    expect(container.textContent).toContain("No data available");
  });

  test("titles each bar with the signed change and running total", () => {
    const { container } = render(<WaterfallChart data={data} />);

    const firstTitle = container.querySelector(".shin-waterfall-chart-bar title")?.textContent;
    expect(firstTitle).toContain("+120");
    expect(firstTitle).toContain("cumulative 120");
  });

  test("formats the cumulative column with formatValue", () => {
    const { container } = render(
      <WaterfallChart data={data} showDataTable formatValue={(value) => `#${value}`} />,
    );

    const rows = container.querySelectorAll(".shin-chart-data-table tbody tr");
    expect(rows[0]?.textContent).toContain("#120");
  });

  test("does not crash on non-finite deltas", () => {
    const { container } = render(
      <WaterfallChart
        data={[
          { label: "Valid", value: 10 },
          { label: "Broken", value: Number.NaN },
          { label: "Infinite", value: Number.POSITIVE_INFINITY },
        ]}
      />,
    );

    expect(container.querySelectorAll(".shin-waterfall-chart-bar").length).toBe(3);
  });
});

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

  test("hides Y gridlines and labels when showGrid is false", () => {
    const { container } = render(<WaterfallChart data={data} showGrid={false} />);
    expect(container.querySelectorAll(".shin-chart-grid-line")).toHaveLength(0);
    expect(container.querySelectorAll(".shin-chart-grid-text")).toHaveLength(0);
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

  test("honors a native aria-label and keeps the default otherwise", () => {
    const custom = render(<WaterfallChart data={data} aria-label="Cash flow" />);
    expect(custom.container.querySelector("svg")?.getAttribute("aria-label")).toBe("Cash flow");
    const fallback = render(<WaterfallChart data={data} />);
    expect(fallback.container.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Waterfall chart",
    );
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

  test("defaults to plain string values without locale grouping", () => {
    const { container } = render(
      <WaterfallChart data={[{ label: "Big", value: 1200 }]} showDataTable />,
    );
    const title = container.querySelector(".shin-waterfall-chart-bar title")?.textContent ?? "";
    expect(title).toContain("+1200");
    expect(title).not.toContain("+1,200");
    const table = container.querySelector(".shin-chart-data-table")?.textContent ?? "";
    expect(table).toContain("1200");
    expect(table).not.toContain("1,200");
  });
});

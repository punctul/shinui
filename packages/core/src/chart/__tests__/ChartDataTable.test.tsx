import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { ChartDataTable } from "../parts/ChartDataTable";

describe("<ChartDataTable /> accessible mirror", () => {
  test("caps large tables and records the sampled row count", () => {
    const rows = Array.from({ length: 1000 }, (_, index) => [index, index * 2]);
    const { container } = render(
      <ChartDataTable columns={["Index", "Value"]} rows={rows} caption="Series" />,
    );

    const bodyRows = container.querySelectorAll("tbody tr");
    expect(bodyRows.length).toBe(200);
    expect(container.querySelector("caption")?.textContent).toContain(
      "showing 200 of 1000 data points",
    );
    // Sampling preserves the ends of the series.
    expect(bodyRows[0]?.textContent).toContain("0");
    expect(bodyRows[bodyRows.length - 1]?.textContent).toContain("999");
  });

  test("does not sample when the table is already within the limit", () => {
    const rows = [
      [1, 10],
      [2, 20],
    ];
    const { container } = render(
      <ChartDataTable columns={["Index", "Value"]} rows={rows} caption="Small" />,
    );

    expect(container.querySelectorAll("tbody tr").length).toBe(2);
    expect(container.querySelector("caption")?.textContent).toBe("Small");
  });

  test("can render visibly below the chart for sighted keyboard users", () => {
    const { container } = render(
      <ChartDataTable
        columns={["Index", "Value"]}
        rows={[[1, 10]]}
        caption="Visible data"
        visible
      />,
    );

    const scroll = container.querySelector(".shin-chart-data-table-scroll");
    expect(scroll).not.toBeNull();
    expect(scroll?.getAttribute("role")).toBe("region");
    expect(scroll?.getAttribute("aria-label")).toBe("Visible data");
    expect(scroll?.getAttribute("tabindex")).toBe("0");
    expect(scroll?.querySelector("table")?.getAttribute("data-visible")).toBe("true");
    const table = container.querySelector("table");
    expect(table?.getAttribute("data-visible")).toBe("true");
    expect(table?.classList.contains("shin-sr-text")).toBe(false);
    expect(table?.parentElement?.className).toContain("shin-chart-data-table-scroll");
  });

  test("hidden tables skip the scroll wrapper so screen-reader layout is unchanged", () => {
    const { container } = render(
      <ChartDataTable columns={["Index", "Value"]} rows={[[1, 10]]} caption="Hidden data" />,
    );
    expect(container.querySelector(".shin-chart-data-table-scroll")).toBeNull();
    const table = container.querySelector("table");
    expect(table?.parentElement).toBe(container);
    expect(table?.classList.contains("shin-sr-text")).toBe(true);
  });

  test("records sampling even when the caller supplies no caption", () => {
    const rows = Array.from({ length: 300 }, (_, index) => [index, index * 2]);
    const { container } = render(<ChartDataTable columns={["Index", "Value"]} rows={rows} />);

    const caption = container.querySelector("caption");
    expect(caption).not.toBeNull();
    expect(caption?.textContent).toBe("(showing 200 of 300 data points)");
  });
});

import { describe, expect, test } from "bun:test";
import { render, within } from "@testing-library/react";
import { TreemapChart } from "..";

describe("TreemapChart Component", () => {
  const data = [
    { label: "Storage A", value: 120 },
    { label: "Storage B", value: 80 },
    { label: "Storage C", value: 40 },
  ];

  test("renders partition rectangles and labels", () => {
    const { container } = render(<TreemapChart data={data} width={400} height={200} />);

    const cells = container.querySelectorAll(".shin-treemap-chart-cell");
    expect(cells.length).toBe(3);

    const svg = container.querySelector("svg") as unknown as HTMLElement;
    expect(within(svg).getByText("Storage A")).toBeDefined();
    expect(within(svg).getByText("Storage B")).toBeDefined();
  });

  test("renders a server-safe hatch overlay for patterned items", () => {
    const patterned = [{ label: "Storage A", value: 120, pattern: 3 as const }, ...data.slice(1)];
    const { container } = render(<TreemapChart data={patterned} width={400} height={200} />);
    const hatch = container.querySelector(".shin-chart-rect-hatch");
    expect(hatch).not.toBeNull();
    expect(hatch?.getAttribute("data-pattern-kind")).toBe("lines");
    expect(hatch?.getAttribute("data-pattern")).toBe("3");
    expect(hatch?.getAttribute("d")?.length ?? 0).toBeGreaterThan(0);
  });

  test("defaults to plain string values and formats titles, labels, and table with formatValue", () => {
    const big = [{ label: "Big", value: 1200 }];
    const plain = render(<TreemapChart data={big} showDataTable />);
    expect(plain.container.querySelector(".shin-treemap-chart-cell title")?.textContent).toBe(
      "Big: 1200",
    );
    const plainTable = plain.container.querySelector(".shin-chart-data-table")?.textContent ?? "";
    expect(plainTable).toContain("1200");
    expect(plainTable).not.toContain("1,200");

    const custom = render(
      <TreemapChart data={big} formatValue={(value) => `$${value}`} showDataTable />,
    );
    expect(custom.container.querySelector(".shin-treemap-chart-cell title")?.textContent).toBe(
      "Big: $1200",
    );
    expect(custom.container.querySelector(".shin-chart-data-table")?.textContent).toContain(
      "$1200",
    );
  });
});

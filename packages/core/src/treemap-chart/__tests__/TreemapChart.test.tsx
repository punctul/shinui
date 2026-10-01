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
});

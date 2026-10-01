import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { AreaChart } from "..";

describe("AreaChart Component", () => {
  const points = [10, 25, 40, 20, 60, 80, 50];

  test("renders shaded area polygon for AreaChart", () => {
    const { container } = render(<AreaChart data={points} />);
    const area = container.querySelector(".shin-chart-area");
    expect(area).toBeDefined();
    expect(area?.getAttribute("d")?.includes("Z")).toBe(true);
  });
});

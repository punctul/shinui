import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { LineChart } from "..";

describe("LineChart Component", () => {
  const points = [10, 25, 40, 20, 60, 80, 50];

  test("generates smooth cubic bezier path for LineChart", () => {
    const { container } = render(<LineChart data={points} curve="monotone" />);
    const path = container.querySelector(".shin-chart-line");
    expect(path?.getAttribute("d")?.includes("C")).toBe(true);
  });

  test("applies LTTB downsampling on dense data points (> 500)", () => {
    const densePoints = Array.from({ length: 1000 }, (_, i) => ({
      label: `P${i}`,
      value: Math.sin(i / 10) * 50 + 50,
    }));

    const { container } = render(<LineChart data={densePoints} maxPoints={100} showDots={true} />);

    const dots = container.querySelectorAll(".shin-chart-dot");
    expect(dots.length).toBe(0);
  });
});

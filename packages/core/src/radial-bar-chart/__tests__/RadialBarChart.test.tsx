import { describe, expect, test } from "bun:test";
import { render, within } from "@testing-library/react";
import { RadialBarChart } from "..";

describe("RadialBarChart Component", () => {
  const data = [
    { label: "Move", value: 450, max: 600, color: "var(--shin-chart-1)" },
    { label: "Exercise", value: 35, max: 45, color: "var(--shin-chart-2)" },
    { label: "Stand", value: 10, max: 12, color: "var(--shin-chart-3)" },
  ];

  test("renders concentric track and progress rings", () => {
    const { container } = render(
      <RadialBarChart data={data} size={220} strokeWidth={12} showLegend />,
    );

    const tracks = container.querySelectorAll(".shin-radial-bar-chart-track");
    expect(tracks.length).toBe(3);

    const fills = container.querySelectorAll(".shin-radial-bar-chart-fill");
    expect(fills.length).toBe(3);

    const legend = container.querySelector(".shin-chart-legend") as unknown as HTMLElement;
    expect(legend).toBeDefined();
    expect(within(legend).getByText("Move")).toBeDefined();
    expect(within(legend).getByText("75%")).toBeDefined();
    const table = container.querySelector(".shin-chart-data-table") as unknown as HTMLElement;
    expect(within(table).getByText("450")).toBeDefined();
  });

  test("omits the legend by default", () => {
    const { container } = render(<RadialBarChart data={data} />);
    expect(container.querySelector(".shin-chart-legend")).toBeNull();
  });
});

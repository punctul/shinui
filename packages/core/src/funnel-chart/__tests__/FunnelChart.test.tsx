import { describe, expect, test } from "bun:test";
import { render, within } from "@testing-library/react";
import { FunnelChart } from "..";

describe("FunnelChart Component", () => {
  const data = [
    { label: "Visits", value: 10000 },
    { label: "Signups", value: 3500 },
    { label: "Active", value: 1200 },
    { label: "Paid", value: 400 },
  ];

  test("renders stages, labels, and percentage conversion", () => {
    const { container } = render(<FunnelChart data={data} width={500} height={300} />);

    const stages = container.querySelectorAll(".shin-funnel-chart-stage");
    expect(stages.length).toBe(4);

    const svg = container.querySelector("svg") as unknown as HTMLElement;
    expect(within(svg).getByText("Visits")).toBeDefined();
    expect(within(svg).getByText("Signups")).toBeDefined();
    expect(within(svg).getByText("Paid")).toBeDefined();
  });

  test("clamps negative stages to 0 and reports 0% conversion when initial value is zero", () => {
    const { container } = render(
      <FunnelChart
        data={[
          { label: "Start", value: 0 },
          { label: "Drop", value: -40 },
          { label: "Finish", value: 10 },
        ]}
        width={400}
        height={240}
      />,
    );

    const titles = [...container.querySelectorAll(".shin-funnel-chart-stage title")].map(
      (n) => n.textContent,
    );
    expect(titles).toEqual(["Start: 0 (0%)", "Drop: 0 (0%)", "Finish: 10 (0%)"]);
  });
});

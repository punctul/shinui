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

  test("renders CVD hatch overlays clipped to patterned stages", () => {
    const { container } = render(
      <FunnelChart
        data={[
          { label: "Visits", value: 100, color: "chart-1", pattern: 1 },
          { label: "Paid", value: 40, color: "chart-2", pattern: 4 },
        ]}
        width={400}
        height={240}
      />,
    );
    const overlays = container.querySelectorAll(".shin-chart-polygon-hatch");
    expect(overlays.length).toBe(2);
    expect(overlays[0]?.getAttribute("data-pattern-kind")).toBe("lines");
    expect(overlays[0]?.getAttribute("d")).toContain("M");
    expect(overlays[1]?.getAttribute("data-pattern-kind")).toBe("dots");
    expect(overlays[0]?.parentElement?.getAttribute("data-color")).toBe("chart-1");
  });

  test("honors a native aria-label and keeps the default otherwise", () => {
    const custom = render(<FunnelChart data={data} aria-label="Pipeline" />);
    expect(custom.container.querySelector("svg")?.getAttribute("aria-label")).toBe("Pipeline");
    const fallback = render(<FunnelChart data={data} />);
    expect(fallback.container.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Conversion funnel",
    );
  });

  test("fits many stages inside the chart height while keeping normal layout", () => {
    const many = Array.from({ length: 21 }, (_, index) => ({
      label: `Stage ${index + 1}`,
      value: 1000 - index * 10,
    }));
    const { container } = render(<FunnelChart data={many} width={480} height={280} />);
    const paths = [...container.querySelectorAll(".shin-funnel-chart-stage")];
    expect(paths.length).toBe(21);
    const lastPath = paths[paths.length - 1];
    const ys = [...(lastPath?.getAttribute("d") ?? "").matchAll(/,(-?[\d.]+)/g)].map((m) =>
      Number(m[1]),
    );
    expect(ys.length).toBe(4);
    for (const y of ys) expect(y).toBeLessThanOrEqual(280);
    const labels = container.querySelectorAll(".shin-funnel-chart-label");
    expect(Number(labels[labels.length - 1]?.getAttribute("y"))).toBeLessThanOrEqual(280);

    const normal = render(
      <FunnelChart
        data={[
          { label: "A", value: 100 },
          { label: "B", value: 60 },
          { label: "C", value: 20 },
        ]}
        width={400}
        height={240}
      />,
    );
    const normalPaths = normal.container.querySelectorAll(".shin-funnel-chart-stage");
    expect(normalPaths[2]?.getAttribute("d")).toContain(",240.0");
  });

  test("defaults to plain string values without locale grouping and honors formatValue", () => {
    const big = [{ label: "Big", value: 10000 }];
    const plain = render(<FunnelChart data={big} showDataTable />);
    expect(plain.container.querySelector(".shin-funnel-chart-badge")?.textContent).toContain(
      "10000",
    );
    expect(plain.container.querySelector(".shin-funnel-chart-stage title")?.textContent).toBe(
      "Big: 10000 (100%)",
    );
    expect(plain.container.querySelector(".shin-chart-data-table")?.textContent).toContain("10000");
    expect(plain.container.querySelector(".shin-chart-data-table")?.textContent).not.toContain(
      "10,000",
    );

    const custom = render(
      <FunnelChart data={big} formatValue={(value) => `${value} users`} showDataTable />,
    );
    expect(custom.container.querySelector(".shin-funnel-chart-badge")?.textContent).toContain(
      "10000 users",
    );
    expect(custom.container.querySelector(".shin-funnel-chart-stage title")?.textContent).toBe(
      "Big: 10000 users (100%)",
    );
    expect(custom.container.querySelector(".shin-chart-data-table")?.textContent).toContain(
      "10000 users",
    );
  });
});

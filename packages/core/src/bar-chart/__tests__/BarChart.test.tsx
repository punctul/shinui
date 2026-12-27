import { describe, expect, test } from "bun:test";
import { fireEvent, render, within } from "@testing-library/react";
import { BarChart } from "..";

describe("BarChart Component", () => {
  const data = [
    { label: "T1", value: 120 },
    { label: "T2", value: 190 },
    { label: "T3", value: 300 },
    { label: "T4", value: 250 },
  ];

  test("renders bar elements corresponding to data length", () => {
    const { container } = render(
      <BarChart data={data} width={360} height={180} showGrid showLabels />,
    );

    const bars = container.querySelectorAll(".shin-bar-chart-bar");
    expect(bars.length).toBe(4);

    const svg = container.querySelector("svg") as unknown as HTMLElement;
    expect(within(svg).getByText("T1")).toBeDefined();
    expect(within(svg).getByText("T4")).toBeDefined();
  });

  test("fills patterned series bars with a tinted hatch pattern", () => {
    const data = [
      { label: "T1", a: 120, b: 80 },
      { label: "T2", a: 190, b: 140 },
    ];
    const series = [
      { key: "a", label: "Alpha", color: "chart-1" as const, pattern: 2 as const },
      { key: "b", label: "Beta", color: "chart-2" as const },
    ];
    const { container } = render(<BarChart data={data} series={series} width={360} height={180} />);
    const bars = container.querySelectorAll(".shin-bar-chart-bar");
    expect(bars[0]?.getAttribute("style")).toContain("url(");
    expect(bars[1]?.getAttribute("style")).toContain("url(");
    expect(bars[2]?.getAttribute("style") ?? "").not.toContain("url(");
    expect(container.querySelector("pattern[id$='-s0-p2']")).not.toBeNull();
  });

  test("renders negative values below a zero baseline", () => {
    const { container } = render(
      <BarChart
        data={[
          { label: "Gain", value: 100 },
          { label: "Loss", value: -50 },
        ]}
        width={360}
        height={180}
      />,
    );

    const bars = container.querySelectorAll(".shin-bar-chart-bar");
    expect(bars.length).toBe(2);

    const positiveY = Number(bars[0]?.getAttribute("y"));
    const negativeY = Number(bars[1]?.getAttribute("y"));

    // Positive bars grow upward from 0; negative bars start at the baseline.
    expect(positiveY).toBeLessThan(negativeY);
    expect(Number(bars[0]?.getAttribute("height"))).toBeGreaterThan(0);
    expect(Number(bars[1]?.getAttribute("height"))).toBeGreaterThan(0);
  });

  test("scales fractional datasets proportionally without clamping maxVal to 1 and keeps dense bars inside plot width", () => {
    const { container } = render(
      <BarChart
        data={[
          { label: "A", value: 0.1 },
          { label: "B", value: 0.2 },
        ]}
        width={300}
        height={200}
      />,
    );
    const bars = container.querySelectorAll(".shin-bar-chart-bar");
    expect(Number(bars[1]?.getAttribute("height"))).toBeGreaterThan(100);

    const dense = Array.from({ length: 450 }, (_, i) => ({ label: String(i), value: i + 1 }));
    const { container: denseContainer } = render(
      <BarChart data={dense} width={300} height={180} />,
    );
    const denseBars = denseContainer.querySelectorAll(".shin-bar-chart-bar");
    const lastBar = denseBars[denseBars.length - 1]!;
    const lastRight = Number(lastBar.getAttribute("x")) + Number(lastBar.getAttribute("width"));
    expect(lastRight).toBeLessThanOrEqual(300);
  });

  test("renders unique evenly spaced ticks for all-negative data", () => {
    const { container } = render(
      <BarChart data={[-10, -20, -30]} width={360} height={180} showGrid showLabels />,
    );
    const labels = [...container.querySelectorAll(".shin-chart-grid-text")].map(
      (node) => node.textContent,
    );
    expect(labels.filter((text) => text === "0")).toHaveLength(1);
    expect(labels).toContain("-30");
    expect(labels).toContain("-15");
  });

  test("maps referenceAreas through sampled source indices when data exceeds maxPoints", () => {
    const items = Array.from({ length: 1000 }, (_, i) => ({ label: String(i), value: i + 1 }));
    const { container } = render(
      <BarChart
        data={items}
        maxPoints={500}
        width={400}
        height={200}
        referenceAreas={[{ axis: "x", from: 600, to: 800, label: "Target" }]}
      />,
    );
    const area = container.querySelector(".shin-chart-reference-area");
    expect(area).not.toBeNull();
    expect(area?.textContent).toBe("Target");
  });

  test("formats tooltips, reference labels, and data table with formatValue over formatTickY", () => {
    const { container } = render(
      <BarChart
        data={[
          { label: "A", value: 1000 },
          { label: "B", value: 2000 },
        ]}
        formatTickY={(value) => `tick:${value}`}
        formatValue={(value) => `val:${value}`}
        referenceLines={[{ value: 1500 }]}
        showDataTable
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });

    expect(container.querySelector(".shin-chart-tooltip")?.textContent).toContain("val:1000");
    expect(container.querySelector(".shin-chart-reference-line")?.textContent).toBe("val:1500");
    expect(container.querySelector(".shin-chart-data-table")?.textContent).toContain("val:1000");

    const gridTexts = [...container.querySelectorAll(".shin-chart-grid-text")].map(
      (node) => node.textContent ?? "",
    );
    expect(gridTexts.some((text) => text.startsWith("tick:"))).toBe(true);
    expect(gridTexts.every((text) => !text.includes("val:"))).toBe(true);
  });

  test("does not render a dashed-line swatch in tooltips for patterned bar series", () => {
    const { container } = render(
      <BarChart
        data={[{ label: "Q1", a: 10, b: 20 }]}
        series={[
          { key: "a", label: "Alpha", pattern: 2 },
          { key: "b", label: "Beta", pattern: 1 },
        ]}
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    const swatches = [...container.querySelectorAll(".shin-chart-tooltip-badge")];
    expect(swatches.length).toBeGreaterThan(0);
    expect(
      swatches.every((node) => !node.classList.contains("shin-chart-tooltip-badge-dash")),
    ).toBe(true);
    expect(swatches.every((node) => node.getAttribute("data-pattern") !== null)).toBe(true);
  });
});

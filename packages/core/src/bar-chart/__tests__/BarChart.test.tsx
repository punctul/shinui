import { describe, expect, test } from "bun:test";
import { render, within } from "@testing-library/react";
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
});

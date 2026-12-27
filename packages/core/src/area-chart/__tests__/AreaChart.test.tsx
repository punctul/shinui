import { describe, expect, test } from "bun:test";
import { fireEvent, render } from "@testing-library/react";
import { AreaChart } from "..";

describe("AreaChart Component", () => {
  const points = [10, 25, 40, 20, 60, 80, 50];

  test("renders shaded area polygon for AreaChart", () => {
    const { container } = render(<AreaChart data={points} />);
    const area = container.querySelector(".shin-chart-area");
    expect(area).toBeDefined();
    expect(area?.getAttribute("d")?.includes("Z")).toBe(true);
  });

  test("routes dashed area series through the same dash attributes", () => {
    const data = [
      { label: "Q1", a: 10 },
      { label: "Q2", a: 20 },
    ];
    const { container } = render(
      <AreaChart
        data={data}
        series={[{ key: "a", label: "Alpha", color: "chart-1", dash: "6 4" }]}
      />,
    );
    const line = container.querySelector(".shin-chart-line");
    expect(line?.getAttribute("stroke-dasharray")).toBe("6 4");
    expect(line?.getAttribute("pathLength")).toBeNull();
    expect(line?.getAttribute("data-dashed")).toBe("true");
  });

  test("overlays a series hatch pattern on the area fill", () => {
    const data = [
      { label: "Q1", a: 10 },
      { label: "Q2", a: 20 },
    ];
    const { container } = render(
      <AreaChart
        data={data}
        series={[{ key: "a", label: "Alpha", color: "chart-1", pattern: 1 }]}
      />,
    );
    const overlay = container.querySelector(".shin-chart-area-pattern");
    expect(overlay?.getAttribute("fill")).toMatch(/^url\(#.*-p1\)$/);
    expect(container.querySelector("pattern[id$='-p1']")).not.toBeNull();
  });

  test("formats values in tooltips and the data table with formatValue", () => {
    const { container } = render(
      <AreaChart
        data={[{ label: "A", value: 1200 }]}
        formatTickY={(value) => `tick:${value}`}
        formatValue={(value) => `amount:${value}`}
        showDataTable
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });

    expect(container.querySelector(".shin-chart-tooltip")?.textContent).toContain("amount:1200");
    expect(container.querySelector(".shin-chart-data-table")?.textContent).toContain("amount:1200");
    const axisTexts = [...container.querySelectorAll(".shin-chart-grid-text")].map(
      (node) => node.textContent ?? "",
    );
    expect(axisTexts.some((text) => text.startsWith("tick:"))).toBe(true);
    expect(axisTexts.every((text) => !text.includes("amount:"))).toBe(true);
  });
});

import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { HeatmapChart } from "..";
import { HeatmapChartInteractive } from "../interactive";

describe("HeatmapChart Component", () => {
  const data = [
    { x: "Mon", y: "Morning", value: 12 },
    { x: "Mon", y: "Afternoon", value: 25 },
    { x: "Tue", y: "Morning", value: 18 },
    { x: "Tue", y: "Afternoon", value: 40 },
  ];

  test("renders grid cells and axis labels", () => {
    const { container } = render(
      <HeatmapChart
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
        cellSize={20}
        showLabels
      />,
    );

    const cells = container.querySelectorAll(".shin-heatmap-chart-cell");
    expect(cells.length).toBe(4);

    const svg = container.querySelector("svg") as unknown as HTMLElement;
    expect(within(svg).getByText("Mon")).toBeDefined();
    expect(within(svg).getByText("Morning")).toBeDefined();

    // Default legend is a continuous gradient bar, not five unrelated swatches.
    const legendBar = container.querySelector(".shin-heatmap-chart-legend-bar");
    expect(legendBar).not.toBeNull();
    expect(container.querySelector(".shin-heatmap-chart-legend")?.textContent).toContain("0");
    expect(container.querySelector(".shin-heatmap-chart-legend")?.textContent).toContain("40");
  });

  test("interactive wrapper shows a tooltip on a touch-style press", () => {
    const { container } = render(
      <HeatmapChartInteractive
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
      />,
    );

    const cell = container.querySelectorAll(".shin-heatmap-chart-cell")[1] as SVGRectElement;
    fireEvent.pointerDown(cell, { pointerType: "touch", clientX: 10, clientY: 10 });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("Tue, Morning");
    expect(tooltip.textContent).toContain("18");
  });

  test("interactive wrapper shows a tooltip for the hovered cell", () => {
    const { container } = render(
      <HeatmapChartInteractive
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
      />,
    );

    const cell = container.querySelectorAll(".shin-heatmap-chart-cell")[0] as SVGRectElement;
    fireEvent.pointerMove(cell, { clientX: 10, clientY: 10 });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("Mon, Morning");
    expect(tooltip.textContent).toContain("12");
  });

  test("preserves stagger timing variable on empty cells with custom colors", () => {
    const { container } = render(
      <HeatmapChart
        data={[{ x: "Mon", y: "Morning", value: 12 }]}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning"]}
      />,
    );
    const cells = container.querySelectorAll(".shin-heatmap-chart-cell");
    const emptyCell = cells[1] as SVGRectElement;
    expect(emptyCell.getAttribute("data-color")).toBe("custom");
    expect(emptyCell.style.getPropertyValue("--shin-stagger")).toBe("1");
  });

  test("keyboard navigation focuses cells and Escape clears the inspection", () => {
    const { container } = render(
      <HeatmapChartInteractive
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    const cellAt = (row: number, col: number) =>
      container.querySelector(
        `[data-heatmap-cell][data-row-index="${row}"][data-col-index="${col}"]`,
      );

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(cellAt(0, 0)?.getAttribute("data-focused")).toBe("true");
    expect(screen.getByRole("tooltip").textContent).toContain("Mon, Morning");

    fireEvent.keyDown(svg, { key: "ArrowDown" });
    expect(cellAt(1, 0)?.getAttribute("data-focused")).toBe("true");
    expect(cellAt(0, 0)?.getAttribute("data-focused")).toBeNull();

    fireEvent.keyDown(svg, { key: "End" });
    expect(cellAt(1, 1)?.getAttribute("data-focused")).toBe("true");

    fireEvent.keyDown(svg, { key: "Home" });
    expect(cellAt(0, 0)?.getAttribute("data-focused")).toBe("true");

    fireEvent.keyDown(svg, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(container.querySelector("[data-focused]")).toBeNull();
  });

  test("supports reverse arrow jumps and a custom value formatter", () => {
    const { container } = render(
      <HeatmapChartInteractive
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
        formatValue={(value) => `${value} pts`}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;

    fireEvent.keyDown(svg, { key: "ArrowLeft" });
    expect(screen.getByRole("tooltip").textContent).toContain("Tue, Afternoon");
    expect(screen.getByRole("tooltip").textContent).toContain("40 pts");

    fireEvent.keyDown(svg, { key: "ArrowUp" });
    expect(
      container
        .querySelector('[data-row-index="0"][data-col-index="1"]')
        ?.getAttribute("data-focused"),
    ).toBe("true");

    fireEvent.keyDown(svg, { key: "ArrowLeft" });
    expect(
      container
        .querySelector('[data-row-index="0"][data-col-index="0"]')
        ?.getAttribute("data-focused"),
    ).toBe("true");
  });

  test("disables inspection and keyboard affordances when tooltip is false", () => {
    const { container } = render(
      <HeatmapChartInteractive
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
        tooltip={false}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;

    expect(svg.getAttribute("tabindex")).toBeNull();
    expect(svg.getAttribute("aria-keyshortcuts")).toBeNull();

    fireEvent.pointerMove(container.querySelector(".shin-heatmap-chart-cell")!);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector("[data-focused]")).toBeNull();
  });

  test("keeps a touch tap pinned but clears hover, blur, and outside presses", () => {
    const { container } = render(
      <HeatmapChartInteractive
        data={data}
        xLabels={["Mon", "Tue"]}
        yLabels={["Morning", "Afternoon"]}
      />,
    );
    const wrapper = container.querySelector(".shin-heatmap-chart-interactive")!;
    const svg = container.querySelector("svg")!;
    const cell = container.querySelector(".shin-heatmap-chart-cell")!;

    fireEvent.pointerMove(cell);
    expect(screen.getByRole("tooltip")).toBeDefined();
    fireEvent.pointerLeave(wrapper, { pointerType: "touch" });
    expect(screen.getByRole("tooltip")).toBeDefined();
    fireEvent.pointerLeave(wrapper, { pointerType: "mouse" });
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(screen.getByRole("tooltip")).toBeDefined();
    fireEvent.blur(svg);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.pointerDown(cell);
    expect(screen.getByRole("tooltip")).toBeDefined();
    fireEvent.pointerDown(wrapper);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.pointerDown(cell);
    expect(screen.getByRole("tooltip")).toBeDefined();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  test("distinguishes separator-colliding keys and colors negative values", () => {
    const { container } = render(
      <HeatmapChart
        data={[
          { x: "a__b", y: "c", value: 10 },
          { x: "a", y: "b__c", value: -5 },
        ]}
        xLabels={["a__b", "a"]}
        yLabels={["c", "b__c"]}
        emptyColor="transparent"
        color="primary"
      />,
    );

    const cellPositive = container.querySelector('[data-cell-x="a__b"][data-cell-y="c"]');
    const cellNegative = container.querySelector('[data-cell-x="a"][data-cell-y="b__c"]');
    expect(cellPositive?.getAttribute("data-cell-color")).toBe("primary");
    expect(cellNegative?.getAttribute("data-cell-color")).toBe("primary");
    expect(cellNegative?.getAttribute("data-cell-value")).toBe("-5");
  });
});

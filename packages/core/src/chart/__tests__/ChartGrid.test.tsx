import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { ChartGrid } from "../parts/ChartGrid";

describe("<ChartGrid /> Micro-primitive", () => {
  const defaultPad = { top: 20, right: 20, bottom: 30, left: 40 };
  const scaleY = (val: number) => 200 - val;
  const scaleX = (val: number) => 40 + val * 20;

  test("renders horizontal grid lines by default", () => {
    const { container } = render(
      <svg role="img" aria-label="Chart grid test">
        <ChartGrid
          width={400}
          height={200}
          pad={defaultPad}
          scaleY={scaleY}
          ticksY={[0, 50, 100]}
          horizontal={true}
          vertical={false}
        />
      </svg>,
    );

    const rows = container.querySelectorAll(".shin-chart-grid-row");
    expect(rows.length).toBe(3);

    const lines = container.querySelectorAll(".shin-chart-grid-line");
    expect(lines.length).toBe(3);

    const texts = container.querySelectorAll(".shin-chart-grid-text");
    expect(texts.length).toBe(3);
    expect(texts[0]?.textContent).toBe("0");
    expect(texts[2]?.textContent).toBe("100");
  });

  test("renders vertical grid lines when vertical is true", () => {
    const { container } = render(
      <svg role="img" aria-label="Chart grid test">
        <ChartGrid
          width={400}
          height={200}
          pad={defaultPad}
          scaleX={scaleX}
          ticksX={[1, 2, 3, 4]}
          horizontal={false}
          vertical={true}
          showLabelsX={true}
        />
      </svg>,
    );

    const cols = container.querySelectorAll(".shin-chart-grid-col");
    expect(cols.length).toBe(4);

    const texts = container.querySelectorAll(".shin-chart-grid-text");
    expect(texts.length).toBe(4);
    expect(texts[0]?.textContent).toBe("1");
  });

  test("respects custom stroke and dasharray", () => {
    const { container } = render(
      <svg role="img" aria-label="Chart grid test">
        <ChartGrid
          width={400}
          height={200}
          pad={defaultPad}
          scaleY={scaleY}
          ticksY={[50]}
          stroke="#ff0000"
          strokeDasharray="4 4"
        />
      </svg>,
    );

    const line = container.querySelector(".shin-chart-grid-line");
    expect(line?.getAttribute("stroke")).toBe("#ff0000");
    expect(line?.getAttribute("stroke-dasharray")).toBe("4 4");
  });
});

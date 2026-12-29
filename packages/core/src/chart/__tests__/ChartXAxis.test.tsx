import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, within } from "@testing-library/react";
import { AreaChart } from "../../area-chart";
import { BarChart } from "../../bar-chart";
import { LineChart } from "../../line-chart";
import { ChartGrid } from "../parts/ChartGrid";
import { getSampledIndices, normalizeData } from "../utils/chart-utils";

afterEach(() => {
  cleanup();
});

describe("Chart X-Axis & Grid Alignment Enhancements", () => {
  describe("getSampledIndices()", () => {
    test("returns empty array when total is 0 or negative", () => {
      expect(getSampledIndices(0, 6)).toEqual([]);
      expect(getSampledIndices(-5, 6)).toEqual([]);
    });

    test("returns all indices when total <= maxTicks", () => {
      expect(getSampledIndices(1, 6)).toEqual([0]);
      expect(getSampledIndices(4, 6)).toEqual([0, 1, 2, 3]);
      expect(getSampledIndices(6, 6)).toEqual([0, 1, 2, 3, 4, 5]);
    });

    test("downsamples dense points while guaranteeing start and end indices", () => {
      const sampled24 = getSampledIndices(24, 6);
      expect(sampled24.length).toBe(6);
      expect(sampled24[0]).toBe(0);
      expect(sampled24[sampled24.length - 1]).toBe(23);

      const sampled100 = getSampledIndices(100, 5);
      expect(sampled100.length).toBe(5);
      expect(sampled100[0]).toBe(0);
      expect(sampled100[sampled100.length - 1]).toBe(99);
    });
  });

  describe("normalizeData() with xKey", () => {
    test("extracts custom xKey property as label", () => {
      const data = [
        { time: "00:00", requests: 120 },
        { time: "06:00", requests: 340 },
        { time: "12:00", requests: 890 },
      ];

      const normalized = normalizeData(data, "time");
      expect(normalized[0]?.label).toBe("00:00");
      expect(normalized[1]?.label).toBe("06:00");
      expect(normalized[2]?.label).toBe("12:00");
    });

    test("falls back to default label / date / month / name when xKey is not found", () => {
      const data = [
        { month: "Jan", value: 100 },
        { month: "Feb", value: 120 },
      ];
      const normalized = normalizeData(data);
      expect(normalized[0]?.label).toBe("Jan");
      expect(normalized[1]?.label).toBe("Feb");
    });
  });

  describe("ChartGrid vertical lines & label separation", () => {
    const pad = { top: 10, right: 10, bottom: 20, left: 30 };

    test("renders vertical lines strictly with x1 === x2 (vertical alignment)", () => {
      const { container } = render(
        <svg role="img" aria-label="Chart grid test">
          <ChartGrid
            width={300}
            height={150}
            pad={pad}
            linesX={[50, 100, 150]}
            vertical={true}
            horizontal={false}
          />
        </svg>,
      );

      const lines = container.querySelectorAll(".shin-chart-grid-line");
      expect(lines.length).toBe(3);

      lines.forEach((line, idx) => {
        const expectedX = [50, 100, 150][idx];
        expect(line.getAttribute("x1")).toBe(String(expectedX));
        expect(line.getAttribute("x2")).toBe(String(expectedX));
        expect(line.getAttribute("y1")).toBe(String(pad.top));
        expect(line.getAttribute("y2")).toBe(String(150 - pad.bottom));
      });
    });

    test("renders X-axis labels when showLabelsX is true, even if vertical is false", () => {
      const { container } = render(
        <svg role="img" aria-label="Chart grid test">
          <ChartGrid
            width={300}
            height={150}
            pad={pad}
            labelsX={[
              { x: 50, text: "Alpha" },
              { x: 150, text: "Beta" },
            ]}
            vertical={false}
            horizontal={false}
            showLabelsX={true}
          />
        </svg>,
      );

      // No vertical line
      expect(container.querySelectorAll(".shin-chart-grid-line").length).toBe(0);

      // Labels are rendered
      const texts = container.querySelectorAll(".shin-chart-grid-text");
      expect(texts.length).toBe(2);
      expect(texts[0]?.textContent).toBe("Alpha");
      expect(texts[1]?.textContent).toBe("Beta");
    });
  });

  describe("<LineChart /> and <AreaChart /> X-axis integration", () => {
    const timeData = [
      { time: "00:00", value: 10 },
      { time: "04:00", value: 25 },
      { time: "08:00", value: 40 },
      { time: "12:00", value: 30 },
      { time: "16:00", value: 55 },
      { time: "20:00", value: 20 },
    ];

    test("LineChart displays X-axis labels and supports xKey", () => {
      const { container } = render(
        <LineChart data={timeData} xKey="time" width={400} height={200} showLabels={true} />,
      );
      const svg = container.querySelector("svg") as unknown as HTMLElement;

      expect(within(svg).getByText("00:00")).toBeDefined();
      expect(within(svg).getByText("12:00")).toBeDefined();
      expect(within(svg).getByText("20:00")).toBeDefined();
    });

    test("AreaChart displays X-axis labels with custom formatTickX", () => {
      const { getByText } = render(
        <AreaChart
          data={timeData}
          xKey="time"
          width={400}
          height={200}
          showLabels={true}
          formatTickX={(val) => `T:${val}`}
        />,
      );

      expect(getByText("T:00:00")).toBeDefined();
      expect(getByText("T:20:00")).toBeDefined();
    });
  });

  describe("<BarChart /> Boundary Grid Lines", () => {
    const quarterData = [
      { quarter: "Q1", value: 100 },
      { quarter: "Q2", value: 150 },
      { quarter: "Q3", value: 200 },
      { quarter: "Q4", value: 180 },
    ];

    test("renders category labels and aligns vertical gridlines at slot boundaries", () => {
      const { container } = render(
        <BarChart
          data={quarterData}
          xKey="quarter"
          width={400}
          height={200}
          showGrid={{ vertical: true, horizontal: true }}
          showLabels={true}
        />,
      );
      const svg = container.querySelector("svg") as unknown as HTMLElement;

      // Labels should exist for all 4 quarters
      expect(within(svg).getByText("Q1")).toBeDefined();
      expect(within(svg).getByText("Q2")).toBeDefined();
      expect(within(svg).getByText("Q3")).toBeDefined();
      expect(within(svg).getByText("Q4")).toBeDefined();

      // For 4 bars, there are 3 boundary vertical lines
      const verticalCols = container.querySelectorAll(".shin-chart-grid-col");
      expect(verticalCols.length).toBe(3);
    });
  });
});

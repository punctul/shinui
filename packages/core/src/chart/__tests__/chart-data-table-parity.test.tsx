import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { CandlestickChart } from "../../candlestick-chart";
import { DonutChart } from "../../donut-chart";
import { FunnelChart } from "../../funnel-chart";
import { GaugeChart } from "../../gauge-chart";
import { HeatmapChart } from "../../heatmap-chart";
import { RadarChart } from "../../radar-chart";
import { RadialBarChart } from "../../radial-bar-chart";
import { ScatterChart } from "../../scatter-chart";
import { TreemapChart } from "../../treemap-chart";

interface TableProps {
  showDataTable?: boolean;
  accessibleData?: boolean;
}

const CASES: readonly [string, (props: TableProps) => ReactNode][] = [
  ["ScatterChart", (props) => <ScatterChart data={[{ x: 1, y: 2 }]} {...props} />],
  [
    "DonutChart",
    (props) => (
      <DonutChart
        segments={[
          { label: "A", value: 60 },
          { label: "B", value: 40 },
        ]}
        {...props}
      />
    ),
  ],
  [
    "RadialBarChart",
    (props) => <RadialBarChart data={[{ label: "Move", value: 70 }]} {...props} />,
  ],
  [
    "FunnelChart",
    (props) => (
      <FunnelChart
        data={[
          { label: "Visits", value: 100 },
          { label: "Paid", value: 40 },
        ]}
        {...props}
      />
    ),
  ],
  [
    "RadarChart",
    (props) => (
      <RadarChart
        data={[
          { label: "A", value: 80 },
          { label: "B", value: 70 },
          { label: "C", value: 90 },
        ]}
        {...props}
      />
    ),
  ],
  ["TreemapChart", (props) => <TreemapChart data={[{ label: "A", value: 10 }]} {...props} />],
  [
    "HeatmapChart",
    (props) => <HeatmapChart data={[{ x: "Mon", y: "AM", value: 12 }]} {...props} />,
  ],
  ["GaugeChart", (props) => <GaugeChart value={64} {...props} />],
  [
    "CandlestickChart",
    (props) => (
      <CandlestickChart
        data={[{ label: "09:00", open: 100, high: 110, low: 95, close: 105 }]}
        {...props}
      />
    ),
  ],
];

describe("chart showDataTable parity", () => {
  for (const [name, renderChart] of CASES) {
    test(`${name} keeps the data table hidden by default`, () => {
      const { container, unmount } = render(renderChart({}));
      const table = container.querySelector(".shin-chart-data-table");
      expect(table).not.toBeNull();
      expect(table?.getAttribute("data-visible")).toBeNull();
      expect(table?.classList.contains("shin-sr-text")).toBe(true);
      expect(container.querySelector(".shin-chart-data-table-scroll")).toBeNull();
      unmount();
    });

    test(`${name} exposes a visible scrollable data table when requested`, () => {
      const { container, unmount } = render(renderChart({ showDataTable: true }));
      const scroll = container.querySelector(".shin-chart-data-table-scroll");
      expect(scroll).not.toBeNull();
      const table = scroll?.querySelector(".shin-chart-data-table");
      expect(table?.getAttribute("data-visible")).toBe("true");
      expect(table?.classList.contains("shin-sr-text")).toBe(false);
      unmount();
    });

    test(`${name} renders no table when accessibleData is disabled`, () => {
      const { container, unmount } = render(
        renderChart({ showDataTable: true, accessibleData: false }),
      );
      expect(container.querySelector(".shin-chart-data-table")).toBeNull();
      expect(container.querySelector(".shin-chart-data-table-scroll")).toBeNull();
      unmount();
    });
  }
});

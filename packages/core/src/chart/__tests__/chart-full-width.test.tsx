import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { AreaChart } from "../../area-chart";
import { BarChart } from "../../bar-chart";
import { BoxPlotChart } from "../../box-plot-chart";
import { CandlestickChart } from "../../candlestick-chart";
import { DonutChart } from "../../donut-chart";
import { FunnelChart } from "../../funnel-chart";
import { GaugeChart } from "../../gauge-chart";
import { HeatmapChart } from "../../heatmap-chart";
import { LineChart } from "../../line-chart";
import { RadarChart } from "../../radar-chart";
import { RadialBarChart } from "../../radial-bar-chart";
import { SankeyChart } from "../../sankey-chart";
import { ScatterChart } from "../../scatter-chart";
import { Sparkline } from "../../sparkline";
import { TreemapChart } from "../../treemap-chart";
import { WaterfallChart } from "../../waterfall-chart";

const lineData = [
  { label: "T1", value: 10 },
  { label: "T2", value: 24 },
  { label: "T3", value: 18 },
];

const funnelData = [
  { label: "Visitors", value: 1200 },
  { label: "Signups", value: 480 },
  { label: "Customers", value: 120 },
];

const treemapData = [
  { label: "Alpha", value: 60 },
  { label: "Beta", value: 40 },
];

const heatmapData = [
  { x: "Mon", y: "AM", value: 3 },
  { x: "Tue", y: "AM", value: 8 },
];

describe("Chart fullWidth fit", () => {
  test("fixed-width charts keep their max width by default", () => {
    const { container } = render(<LineChart data={lineData} width={320} height={160} />);
    const root = container.querySelector(".shin-chart-container") as HTMLElement;

    expect(root.getAttribute("data-fit")).toBeNull();
    expect(root.style.maxWidth).toBe("320px");
  });

  test("rectangular charts remove the max width and mark the full fit", () => {
    const { container } = render(<LineChart data={lineData} fullWidth />);
    const root = container.querySelector(".shin-chart-container") as HTMLElement;

    expect(root.getAttribute("data-fit")).toBe("full");
    expect(root.style.maxWidth).toBe("");
  });

  test("loading placeholders keep the design aspect ratio in full mode", () => {
    const { container } = render(<BarChart data={[]} width={300} height={180} fullWidth loading />);
    const state = container.querySelector(".shin-chart-state") as HTMLElement;

    expect(state.getAttribute("data-fit")).toBe("full");
    expect(state.style.maxWidth).toBe("");
    expect(state.style.height).toBe("");
    expect(state.style.aspectRatio).toBe("300 / 180");
  });

  test("circular charts fill the container without a fixed inline box", () => {
    const { container } = render(
      <DonutChart
        segments={[
          { label: "A", value: 60 },
          { label: "B", value: 40 },
        ]}
        fullWidth
      />,
    );
    const root = container.querySelector(".shin-donut-chart-container") as HTMLElement;
    const ring = container.querySelector(".shin-donut-chart-ring") as HTMLElement;

    expect(root.getAttribute("data-fit")).toBe("full");
    expect(ring.style.width).toBe("");
    expect(ring.style.height).toBe("");
  });

  test("gauge and radar full mode use the available width", () => {
    const { container } = render(
      <>
        <GaugeChart value={64} fullWidth />
        <RadarChart
          data={lineData.map((point) => ({ label: point.label, value: point.value }))}
          fullWidth
        />
      </>,
    );
    const gauge = container.querySelector(".shin-gauge-chart-container") as HTMLElement;
    const radar = container.querySelector(".shin-radar-chart-container") as HTMLElement;

    expect(gauge.getAttribute("data-fit")).toBe("full");
    expect(gauge.style.width).toBe("100%");
    expect(radar.getAttribute("data-fit")).toBe("full");
    expect(radar.style.width).toBe("100%");
  });

  test("all rectangular and radial chart families expose fullWidth", () => {
    const cases = [
      {
        name: "AreaChart",
        selector: ".shin-chart-container",
        element: <AreaChart data={lineData} fullWidth />,
      },
      {
        name: "BarChart",
        selector: ".shin-chart-container",
        element: <BarChart data={lineData} fullWidth />,
      },
      {
        name: "CandlestickChart",
        selector: ".shin-chart-container",
        element: (
          <CandlestickChart
            data={[{ label: "T1", open: 10, high: 16, low: 8, close: 13 }]}
            fullWidth
          />
        ),
      },
      {
        name: "FunnelChart",
        selector: ".shin-funnel-chart-container",
        element: <FunnelChart data={funnelData} fullWidth />,
      },
      {
        name: "TreemapChart",
        selector: ".shin-treemap-chart-container",
        element: <TreemapChart data={treemapData} fullWidth />,
      },
      {
        name: "HeatmapChart",
        selector: ".shin-heatmap-chart-container",
        element: <HeatmapChart data={heatmapData} fullWidth />,
      },
      {
        name: "RadialBarChart",
        selector: ".shin-radial-bar-chart-container",
        element: <RadialBarChart data={[{ label: "A", value: 40 }]} fullWidth />,
      },
      {
        name: "ScatterChart",
        selector: ".shin-chart-container",
        element: <ScatterChart data={[{ x: 1, y: 2 }]} fullWidth />,
      },
    ];

    for (const { name, selector, element } of cases) {
      const { container, unmount } = render(element);
      const root = container.querySelector(selector) as HTMLElement;
      expect(root.getAttribute("data-fit"), name).toBe("full");
      unmount();
    }
  });

  test("static chart families share the chart-container primitive", () => {
    const charts = [
      {
        name: "BoxPlotChart",
        element: <BoxPlotChart data={[{ label: "A", values: [1, 2, 3] }]} fullWidth />,
      },
      { name: "FunnelChart", element: <FunnelChart data={funnelData} fullWidth /> },
      {
        name: "WaterfallChart",
        element: <WaterfallChart data={[{ label: "Revenue", value: 10 }]} fullWidth />,
      },
      { name: "TreemapChart", element: <TreemapChart data={treemapData} fullWidth /> },
      {
        name: "SankeyChart",
        element: (
          <SankeyChart
            nodes={[
              { id: "a", label: "A" },
              { id: "b", label: "B" },
            ]}
            links={[{ source: "a", target: "b", value: 10 }]}
            fullWidth
          />
        ),
      },
    ];

    for (const { name, element } of charts) {
      const { container, unmount } = render(element);
      const root = container.querySelector(".shin-chart-container");
      expect(root, name).not.toBeNull();
      expect(root?.getAttribute("data-fit"), name).toBe("full");
      unmount();
    }
  });

  test("sparkline uses the full-width attribute and keeps a viewBox when empty", () => {
    const { container } = render(<Sparkline data={[2, 5, 3, 8]} fullWidth />);
    const svg = container.querySelector("svg.shin-sparkline") as SVGElement;
    expect(svg.getAttribute("data-fit")).toBe("full");

    const { container: emptyContainer } = render(<Sparkline data={[]} fullWidth />);
    const emptySvg = emptyContainer.querySelector("svg.shin-sparkline") as SVGElement;
    expect(emptySvg.getAttribute("viewBox")).toBe("0 0 120 36");
  });

  test("renders showDataTable as a sibling below the chart stage for radial and gauge charts", () => {
    const cases = [
      {
        stage: ".shin-gauge-chart-stage",
        el: <GaugeChart value={64} centerContent="64%" showDataTable />,
      },
      {
        stage: ".shin-radar-chart-stage",
        el: (
          <RadarChart
            data={[
              { label: "A", value: 10 },
              { label: "B", value: 20 },
              { label: "C", value: 30 },
            ]}
            showDataTable
          />
        ),
      },
      {
        stage: ".shin-donut-chart-stage",
        el: <DonutChart value={60} showDataTable />,
      },
      {
        stage: ".shin-radial-bar-chart-stage",
        el: (
          <RadialBarChart data={[{ label: "A", value: 40 }]} legendPosition="right" showDataTable />
        ),
      },
    ];
    for (const { stage, el } of cases) {
      const { container, unmount } = render(el);
      const stageEl = container.querySelector(stage);
      const tableWrapper = container.querySelector(".shin-chart-data-table-scroll");
      expect(stageEl, stage).not.toBeNull();
      expect(tableWrapper, stage).not.toBeNull();
      expect(stageEl?.contains(tableWrapper), stage).toBe(false);
      unmount();
    }
  });
});

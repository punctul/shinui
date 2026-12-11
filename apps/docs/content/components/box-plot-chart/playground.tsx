"use client";

import type { BoxPlotChartDatum } from "@punctul/core/box-plot-chart";
import { BoxPlotChart } from "@punctul/core/box-plot-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

const LATENCY: readonly BoxPlotChartDatum[] = [
  { label: "Search", values: [42, 48, 51, 55, 58, 61, 64] },
  { label: "Checkout", values: [88, 92, 97, 101, 106, 112] },
  { label: "Recommendations", values: [120, 128, 135, 141, 148, 156, 210] },
  { label: "Profile", values: [64, 68, 71, 75, 79, 83] },
  { label: "Inventory", values: [95, 102, 110, 118, 126, 133] },
];

const SPEND: readonly BoxPlotChartDatum[] = [
  { label: "Starter", values: [120, 140, 155, 170, 190, 220] },
  { label: "Growth", values: [340, 380, 420, 460, 510, 580, 720] },
  { label: "Scale", values: [780, 840, 920, 1010, 1120, 1240] },
  { label: "Enterprise", values: [1600, 1800, 2050, 2350, 2700, 3100] },
];

interface BoxPlotChartPlaygroundProps {
  dataset: "latency" | "spend";
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  height: number;
  color: string;
  showGrid: boolean;
  showOutliers: boolean;
  showDataTable: boolean;
  valueFormat: "number" | "ms";
}

export const Playground = definePlayground<BoxPlotChartPlaygroundProps>({
  component: "BoxPlotChart",
  controls: {
    ...chartCommonControls,
    dataset: {
      options: ["latency", "spend"],
      default: "latency",
      description: "Distribution dataset shown in the preview",
    },
    height: {
      min: 200,
      max: 320,
      step: 20,
      default: 260,
    },
    color: {
      kind: "color",
      options: ["primary", "accent", "success", "chart-1", "chart-2", "chart-3"],
      default: "primary",
      description: "Box, whisker, median and outlier color",
    },
    showGrid: {
      default: true,
    },
    showOutliers: {
      default: true,
    },
    showDataTable: {
      default: false,
      description: "Render the accessible five-number table visibly below the chart",
    },
    valueFormat: {
      options: ["number", "ms"],
      default: "number",
      description: "Value formatter used by titles and the data table",
    },
  },
  snippet: (values) => {
    const formatter =
      values.valueFormat === "ms" ? '\n  formatValue={(value) => value + " ms"}' : "";
    return `<BoxPlotChart
  data={${values.dataset === "latency" ? "latency" : "spend"}}
  width={560}
  height={${values.height}}
  color="${values.color}"${values.showGrid ? "" : "\n  showGrid={false}"}${
    values.showOutliers ? "" : "\n  showOutliers={false}"
  }${values.fullWidth ? "\n  fullWidth" : ""}${values.accessibleData ? "" : "\n  accessibleData={false}"}${
    values.animate ? "" : "\n  animate={false}"
  }${values.showDataTable ? "\n  showDataTable" : ""}${formatter}
/>`;
  },
  render: (values) => {
    const data = values.dataset === "latency" ? LATENCY : SPEND;
    const formatValue = values.valueFormat === "ms" ? (value: number) => `${value} ms` : undefined;

    return (
      <>
        <div>
          <Heading level={4} size="h5">
            {values.dataset === "latency" ? "p95 latency by endpoint" : "Plan spend distribution"}
          </Heading>
          <Text variant="muted">
            Boxes hold the interquartile range; circles mark Tukey outliers outside 1.5 × IQR.
          </Text>
        </div>

        <BoxPlotChart
          data={data}
          width={560}
          height={values.height}
          color={values.color as ShinColorProp}
          showGrid={values.showGrid}
          showOutliers={values.showOutliers}
          fullWidth={values.fullWidth}
          accessibleData={values.accessibleData}
          animate={values.animate}
          showDataTable={values.showDataTable}
          formatValue={formatValue}
          ariaLabel={
            values.dataset === "latency" ? "Latency by endpoint" : "Plan spend distribution"
          }
        />
      </>
    );
  },
});

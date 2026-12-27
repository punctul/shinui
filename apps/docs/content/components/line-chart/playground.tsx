"use client";

import { LineChart } from "@punctul/core/line-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface LineChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  dataset: "single" | "multi";
  color: string;
  curve: "monotone" | "linear";
  showDots: boolean;
  showLegend: boolean;
  gridMode: "horizontal" | "both";
  showLabels: boolean;
  xTicksCount: number;
  interactive: boolean;
  showReferenceLine: boolean;
  showReferenceBand: boolean;
  brushZoom: boolean;
  strokeWidth: number;
  height: number;
  valueFormat: "number" | "ms";
}

const singleSeriesData = [
  { time: "00:00", value: 16 },
  { time: "01:00", value: 14 },
  { time: "02:00", value: 12 },
  { time: "03:00", value: 10 },
  { time: "04:00", value: 8 },
  { time: "05:00", value: 9 },
  { time: "06:00", value: 14 },
  { time: "07:00", value: 24 },
  { time: "08:00", value: 38 },
  { time: "09:00", value: 52 },
  { time: "10:00", value: 64 },
  { time: "11:00", value: 74 },
  { time: "12:00", value: 82 },
  { time: "13:00", value: 80 },
  { time: "14:00", value: 76 },
  { time: "15:00", value: 72 },
  { time: "16:00", value: 68 },
  { time: "17:00", value: 62 },
  { time: "18:00", value: 54 },
  { time: "19:00", value: 48 },
  { time: "20:00", value: 42 },
  { time: "21:00", value: 34 },
  { time: "22:00", value: 24 },
  { time: "23:00", value: 18 },
];

const multiSeriesData = [
  { time: "00:00", usEast: 16, euWest: 22, apEast: 45 },
  { time: "01:00", usEast: 14, euWest: 20, apEast: 44 },
  { time: "02:00", usEast: 12, euWest: 18, apEast: 42 },
  { time: "03:00", usEast: 10, euWest: 16, apEast: 40 },
  { time: "04:00", usEast: 8, euWest: 15, apEast: 38 },
  { time: "05:00", usEast: 9, euWest: 17, apEast: 40 },
  { time: "06:00", usEast: 14, euWest: 28, apEast: 48 },
  { time: "07:00", usEast: 24, euWest: 40, apEast: 52 },
  { time: "08:00", usEast: 38, euWest: 65, apEast: 58 },
  { time: "09:00", usEast: 52, euWest: 72, apEast: 64 },
  { time: "10:00", usEast: 64, euWest: 82, apEast: 72 },
  { time: "11:00", usEast: 74, euWest: 90, apEast: 80 },
  { time: "12:00", usEast: 82, euWest: 94, apEast: 85 },
  { time: "13:00", usEast: 80, euWest: 92, apEast: 84 },
  { time: "14:00", usEast: 76, euWest: 88, apEast: 79 },
  { time: "15:00", usEast: 72, euWest: 82, apEast: 74 },
  { time: "16:00", usEast: 68, euWest: 75, apEast: 66 },
  { time: "17:00", usEast: 62, euWest: 68, apEast: 60 },
  { time: "18:00", usEast: 54, euWest: 62, apEast: 55 },
  { time: "19:00", usEast: 48, euWest: 55, apEast: 50 },
  { time: "20:00", usEast: 42, euWest: 48, apEast: 46 },
  { time: "21:00", usEast: 34, euWest: 38, apEast: 43 },
  { time: "22:00", usEast: 24, euWest: 30, apEast: 40 },
  { time: "23:00", usEast: 18, euWest: 25, apEast: 42 },
];

const seriesDefinitions = [
  { key: "usEast", label: "US-East", color: "chart-1" as const },
  { key: "euWest", label: "EU-West", color: "chart-2" as const, dash: "6 4" },
  { key: "apEast", label: "AP-East", color: "chart-3" as const, pattern: 4 as const },
];

function LineChartPreview({ values }: { values: LineChartPlaygroundProps }) {
  const [domain, setDomain] = useState<[number, number] | null>(null);
  const isMulti = values.dataset === "multi";

  return (
    <>
      <div>
        <Heading level={4} size="h5">
          {isMulti ? "Multi-Region API Latency (p99 ms)" : "Primary Gateway Latency (p99 ms)"}
        </Heading>
        <Text variant="muted">Crosshair tracking with binary search on hover.</Text>
      </div>

      <LineChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        animate={values.animate}
        data={isMulti ? multiSeriesData : singleSeriesData}
        series={isMulti ? seriesDefinitions : undefined}
        xKey="time"
        width={540}
        height={values.height}
        color={values.color as ShinColorProp}
        curve={values.curve}
        showDots={values.showDots}
        showGrid={{ horizontal: true, vertical: values.gridMode === "both" }}
        showLabels={values.showLabels}
        xTicksCount={values.xTicksCount}
        legend={values.showLegend}
        interactive={values.interactive}
        strokeWidth={values.strokeWidth}
        referenceLines={
          values.showReferenceLine ? [{ value: 180, label: "SLA 180 ms" }] : undefined
        }
        referenceAreas={
          values.showReferenceBand
            ? [{ axis: "y", from: 60, to: 80, label: "Target zone" }]
            : undefined
        }
        xDomain={values.brushZoom ? (domain ?? undefined) : undefined}
        onBrushChange={values.brushZoom ? setDomain : undefined}
        tooltipValueLabel="Latency (ms)"
        pointLabelPrefix="Time"
        formatValue={values.valueFormat === "ms" ? (value: number) => `${value} ms` : undefined}
      />
    </>
  );
}

export const Playground = definePlayground<LineChartPlaygroundProps>({
  component: "LineChart",
  controls: {
    ...chartCommonControls,
    dataset: {
      options: ["single", "multi"],
      default: "multi",
      description: "Single line or multi-series overlay",
    },
    color: {
      kind: "color",
      default: "primary",
      options: ["primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Primary stroke color token in single series mode",
    },
    curve: {
      options: ["monotone", "linear"],
      default: "monotone",
      description: "Monotone cubic spline or linear vertex connection",
    },
    showDots: {
      default: true,
      description: "Display circles at data vertices",
    },
    showLegend: {
      default: true,
      description: "Interactive legend to toggle series visibility",
    },
    gridMode: {
      options: ["horizontal", "both"],
      default: "both",
      description: "Grid ticks alignment",
    },
    showLabels: {
      default: true,
      description: "Show category labels along the X axis",
    },
    xTicksCount: {
      min: 4,
      max: 12,
      step: 1,
      default: 6,
      description: "Target number of X-axis tick labels",
    },
    interactive: {
      default: true,
      description: "Enable hover crosshair tracking and tooltips",
    },
    showReferenceLine: {
      default: false,
      description: "Draw a 180 ms latency SLA reference line",
    },
    showReferenceBand: {
      default: false,
      description: "Shade the 60–80 ms target band",
    },
    brushZoom: {
      default: false,
      description: "Enable drag/keyboard brush zoom",
    },
    strokeWidth: {
      min: 1,
      max: 4,
      step: 0.5,
      default: 2.5,
      description: "Line stroke thickness in pixels",
    },
    height: {
      min: 180,
      max: 320,
      step: 20,
      default: 240,
      description: "SVG viewport height in pixels",
    },
    valueFormat: {
      options: ["number", "ms"],
      default: "number",
      description: "Value formatter used by tooltips, reference labels, and the data table",
    },
  },
  snippet: (values) => {
    const shared = `  width={560}
  height={${values.height}}
  curve="${values.curve}"
  strokeWidth={${values.strokeWidth}}
  showDots={${values.showDots}}${values.showLabels ? "" : "\n  showLabels={false}"}${
    values.xTicksCount !== 6 ? `\n  xTicksCount={${values.xTicksCount}}` : ""
  }${values.interactive ? "" : "\n  interactive={false}"}${values.showLegend ? "\n  legend" : ""}${
    values.showReferenceLine ? '\n  referenceLines={[{ value: 180, label: "SLA 180 ms" }]}' : ""
  }${
    values.showReferenceBand
      ? '\n  referenceAreas={[{ axis: "y", from: 60, to: 80, label: "Target zone" }]}'
      : ""
  }${values.brushZoom ? "\n  xDomain={domain ?? undefined}\n  onBrushChange={setDomain}" : ""}${
    values.valueFormat === "ms" ? '\n  formatValue={(value) => value + " ms"}' : ""
  }
  tooltipValueLabel="Latency (ms)"`;

    return values.dataset === "multi"
      ? `<LineChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={multiSeriesData}
  series={seriesDefinitions}
  xKey="time"
${shared}
/>`
      : `<LineChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={singleSeriesData}
  xKey="time"
  color="${values.color}"
${shared}
/>`;
  },
  render: (values) => <LineChartPreview values={values} />,
});

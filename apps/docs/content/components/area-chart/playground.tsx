"use client";

import { AreaChart } from "@punctul/core/area-chart";
import { Heading, Text } from "@punctul/core/typography";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface AreaChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  dataset: "single" | "multi";
  curve: "monotone" | "linear";
  gradientOpacity: number;
  color: "primary" | "accent" | "success" | "warning" | "danger";
  height: number;
  showDots: boolean;
  showLabels: boolean;
  showLegend: boolean;
  interactive: boolean;
  gridMode: "horizontal" | "both";
  xTicksCount: number;
  showThreshold: boolean;
  showReferenceBand: boolean;
  brushZoom: boolean;
  strokeWidth: number;
  valueFormat: "number" | "ms";
}

const trafficData = [
  { label: "Jan 25", value: 34 },
  { label: "Feb 25", value: 48 },
  { label: "Mar 25", value: 42 },
  { label: "Apr 25", kicker: "Easter", value: 68 },
  { label: "May 25", value: 85 },
  { label: "Jun 25", value: 78 },
  { label: "Jul 25", value: 92 },
  { label: "Aug 25", value: 110 },
  { label: "Sep 25", value: 104 },
  { label: "Oct 25", value: 125 },
  { label: "Nov 25", value: 140 },
  { label: "Dec 25", value: 165 },
  { label: "Jan 26", value: 132 },
  { label: "Feb 26", value: 148 },
  { label: "Mar 26", value: 158 },
  { label: "Apr 26", value: 176 },
  { label: "May 26", value: 192 },
  { label: "Jun 26", value: 184 },
  { label: "Jul 26", value: 205 },
  { label: "Aug 26", value: 222 },
  { label: "Sep 26", value: 236 },
  { label: "Oct 26", value: 254 },
  { label: "Nov 26", value: 268 },
  { label: "Dec 26", value: 288 },
];

const regionalTrafficData = [
  { month: "Jan 25", usEast: 15, euWest: 11, apEast: 8 },
  { month: "Feb 25", usEast: 22, euWest: 16, apEast: 10 },
  { month: "Mar 25", usEast: 19, euWest: 14, apEast: 9 },
  { month: "Apr 25", usEast: 31, euWest: 22, apEast: 15 },
  { month: "May 25", usEast: 38, euWest: 28, apEast: 19 },
  { month: "Jun 25", usEast: 35, euWest: 26, apEast: 17 },
  { month: "Jul 25", usEast: 41, euWest: 30, apEast: 21 },
  { month: "Aug 25", usEast: 50, euWest: 36, apEast: 24 },
  { month: "Sep 25", usEast: 47, euWest: 34, apEast: 23 },
  { month: "Oct 25", usEast: 56, euWest: 41, apEast: 28 },
  { month: "Nov 25", usEast: 63, euWest: 46, apEast: 31 },
  { month: "Dec 25", usEast: 74, euWest: 54, apEast: 37 },
  { month: "Jan 26", usEast: 59, euWest: 44, apEast: 29 },
  { month: "Feb 26", usEast: 67, euWest: 49, apEast: 32 },
  { month: "Mar 26", usEast: 71, euWest: 52, apEast: 35 },
  { month: "Apr 26", usEast: 79, euWest: 58, apEast: 39 },
  { month: "May 26", usEast: 86, euWest: 63, apEast: 43 },
  { month: "Jun 26", usEast: 83, euWest: 61, apEast: 40 },
  { month: "Jul 26", usEast: 92, euWest: 68, apEast: 45 },
  { month: "Aug 26", usEast: 100, euWest: 73, apEast: 49 },
  { month: "Sep 26", usEast: 106, euWest: 78, apEast: 52 },
  { month: "Oct 26", usEast: 114, euWest: 84, apEast: 56 },
  { month: "Nov 26", usEast: 121, euWest: 88, apEast: 59 },
  { month: "Dec 26", usEast: 130, euWest: 95, apEast: 63 },
];

const seriesDefinitions = [
  { key: "usEast", label: "US-East", color: "chart-1" as const },
  { key: "euWest", label: "EU-West", color: "chart-2" as const },
  { key: "apEast", label: "AP-East", color: "chart-3" as const },
];

function AreaChartPreview({ values }: { values: AreaChartPlaygroundProps }) {
  const [domain, setDomain] = useState<[number, number] | null>(null);
  const isMulti = values.dataset === "multi";

  return (
    <>
      <div>
        <Heading level={4} size="h5">
          {isMulti ? "Regional CDN Egress (TB/mo)" : "Network Throughput (TB/mo)"}
        </Heading>
        <Text variant="muted">
          {isMulti
            ? "24 months of edge egress across three regions with gradient fills."
            : "24 months of edge CDN egress bandwidth with cubic spline smoothing."}
        </Text>
      </div>
      <AreaChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        animate={values.animate}
        data={isMulti ? regionalTrafficData : trafficData}
        series={isMulti ? seriesDefinitions : undefined}
        xKey={isMulti ? "month" : undefined}
        width={540}
        height={values.height}
        color={isMulti ? undefined : values.color}
        curve={values.curve}
        strokeWidth={values.strokeWidth}
        showDots={values.showDots}
        showLabels={values.showLabels}
        showGrid={{ horizontal: true, vertical: values.gridMode === "both" }}
        xTicksCount={values.xTicksCount}
        legend={values.showLegend}
        interactive={values.interactive}
        gradientOpacity={values.gradientOpacity}
        referenceLines={
          values.showThreshold ? [{ value: 200, label: "Capacity 200 TB" }] : undefined
        }
        referenceAreas={
          values.showReferenceBand
            ? [{ axis: "y", from: 120, to: 160, label: "Target zone" }]
            : undefined
        }
        xDomain={values.brushZoom ? (domain ?? undefined) : undefined}
        onBrushChange={values.brushZoom ? setDomain : undefined}
        tooltipValueLabel="Bandwidth (TB)"
        pointLabelPrefix="Month"
        formatValue={values.valueFormat === "ms" ? (value: number) => `${value} ms` : undefined}
      />
    </>
  );
}

export const Playground = definePlayground<AreaChartPlaygroundProps>({
  component: "AreaChart",
  controls: {
    ...chartCommonControls,
    dataset: {
      options: ["single", "multi"],
      default: "multi",
      description: "Single gradient area or multi-region overlay",
    },
    curve: {
      options: ["monotone", "linear"],
      default: "monotone",
      description: "Interpolation curve algorithm",
    },
    gradientOpacity: {
      min: 0.1,
      max: 0.8,
      step: 0.05,
      default: 0.35,
      description: "Base opacity of gradient fill",
    },
    color: {
      kind: "color",
      options: ["primary", "accent", "success", "warning", "danger"],
      default: "primary",
      description: "Theme accent color variable (single series only)",
    },
    height: {
      min: 180,
      max: 320,
      step: 20,
      default: 240,
      description: "SVG viewport height in pixels",
    },
    showDots: {
      default: true,
      description: "Display circles at data vertices (up to 60 points)",
    },
    showLabels: {
      default: true,
      description: "Show month labels along the X axis",
    },
    showLegend: {
      default: true,
      description: "Display the interactive series legend",
    },
    interactive: {
      default: true,
      description: "Enable hover crosshair tracking and tooltips",
    },
    gridMode: {
      options: ["horizontal", "both"],
      default: "horizontal",
      description: "Grid ticks alignment",
    },
    xTicksCount: {
      min: 4,
      max: 12,
      step: 1,
      default: 6,
      description: "Target number of X-axis tick labels",
    },
    showThreshold: {
      default: true,
      description: "Draw the 200 TB capacity reference line",
    },
    showReferenceBand: {
      default: false,
      description: "Shade the 120–160 TB target band",
    },
    brushZoom: {
      default: false,
      description: "Enable drag/keyboard brush zoom",
    },
    strokeWidth: {
      min: 1,
      max: 4,
      step: 0.5,
      default: 2,
      description: "Outline stroke thickness in pixels",
    },
    valueFormat: {
      options: ["number", "ms"],
      default: "number",
      description: "Value formatter used by tooltips, reference labels, and the data table",
    },
  },
  snippet: (values) => {
    const shared = `  width={540}
  height={${values.height}}
  curve="${values.curve}"
  strokeWidth={${values.strokeWidth}}
  gradientOpacity={${values.gradientOpacity}}
  showDots={${values.showDots}}${values.showLabels ? "" : "\n  showLabels={false}"}${values.showLegend ? "\n  legend" : ""}${values.interactive ? "" : "\n  interactive={false}"}${values.xTicksCount !== 6 ? `\n  xTicksCount={${values.xTicksCount}}` : ""}${values.showThreshold ? '\n  referenceLines={[{ value: 200, label: "Capacity 200 TB" }]}' : ""}${
    values.showReferenceBand
      ? '\n  referenceAreas={[{ axis: "y", from: 120, to: 160, label: "Target zone" }]}'
      : ""
  }${values.brushZoom ? "\n  xDomain={domain ?? undefined}\n  onBrushChange={setDomain}" : ""}${
    values.valueFormat === "ms" ? '\n  formatValue={(value) => value + " ms"}' : ""
  }
  tooltipValueLabel="Bandwidth (TB)"`;

    return values.dataset === "multi"
      ? `<AreaChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={regionalTrafficData}
  series={seriesDefinitions}
  xKey="month"
${shared}
/>`
      : `<AreaChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={trafficData}
  color="var(--shin-${values.color})"
${shared}
/>`;
  },
  render: (values) => <AreaChartPreview values={values} />,
});

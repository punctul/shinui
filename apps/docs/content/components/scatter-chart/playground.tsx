"use client";

import { ScatterChart } from "@punctul/core/scatter-chart";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface ScatterChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  pointRadius: number;
  maxBubbleRadius: number;
  bubbleScale: "area" | "radius";
  gridMode: "horizontal" | "both";
  interactive: boolean;
  legend: boolean;
  legendPosition: "top" | "bottom" | "left" | "right";
  sizeLegend: boolean;
  showLabelsX: boolean;
  showLabelsY: boolean;
  height: number;
  color: "primary" | "accent" | "success";
  valueFormat: "number" | "currency";
}

const benchmarkSeries = [
  {
    key: "framework",
    label: "Framework",
    color: "chart-1" as const,
    shape: "circle" as const,
    pattern: 1 as const,
  },
  {
    key: "tooling",
    label: "Tooling",
    color: "chart-2" as const,
    shape: "square" as const,
    pattern: 2 as const,
  },
  {
    key: "shinui",
    label: "ShinUI",
    color: "chart-3" as const,
    shape: "diamond" as const,
    pattern: 4 as const,
  },
];

const benchmarkPoints = [
  { x: 8, y: 18, z: 8, label: "Vanilla JS", series: "shinui" },
  { x: 12, y: 35, z: 25, label: "React 19 Core", series: "framework" },
  { x: 24, y: 68, z: 42, label: "Next.js App Router", series: "framework" },
  { x: 30, y: 45, z: 22, label: "Qwik Resumable", series: "framework" },
  { x: 38, y: 52, z: 18, label: "Vite Bundler", series: "tooling" },
  { x: 45, y: 30, z: 15, label: "Legacy Bundles", series: "tooling" },
  { x: 55, y: 88, z: 65, label: "ShinUI Micro-Suite", series: "shinui" },
  { x: 62, y: 76, z: 48, label: "VirtualList Engine", series: "shinui" },
  { x: 68, y: 55, z: 35, label: "Astro Islands", series: "framework" },
  { x: 72, y: 44, z: 30, label: "Bun Native Runtime", series: "tooling" },
  { x: 85, y: 94, z: 80, label: "Web Platform Primitives", series: "shinui" },
  { x: 92, y: 70, z: 55, label: "Edge Runtime", series: "tooling" },
];

export const Playground = definePlayground<ScatterChartPlaygroundProps>({
  component: "ScatterChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    maxBubbleRadius: {
      min: 10,
      max: 30,
      step: 2,
      default: 20,
      description: "Max bubble radius for largest z-value",
    },
    bubbleScale: {
      options: ["area", "radius"],
      default: "area",
      description: "Encode bubble magnitude by area (recommended) or radius",
    },
    pointRadius: {
      min: 2,
      max: 8,
      step: 1,
      default: 4,
      description: "Base radius for points without a z-value",
    },
    gridMode: {
      options: ["horizontal", "both"],
      default: "both",
      description: "Grid ticks alignment",
    },
    interactive: {
      default: true,
      description: "Enable hover highlighting and tooltips",
    },
    legend: {
      demo: true,
      default: true,
      description: "Display the series legend",
    },
    legendPosition: {
      options: ["top", "bottom", "left", "right"],
      default: "top",
      description: "Placement of the series legend",
    },
    sizeLegend: {
      demo: true,
      default: true,
      description: "Display the bubble-size legend",
    },
    showLabelsX: {
      default: true,
      description: "Show X-axis tick labels",
    },
    showLabelsY: {
      default: true,
      description: "Show Y-axis tick labels",
    },
    height: {
      min: 180,
      max: 320,
      step: 20,
      default: 240,
      description: "SVG viewport height in pixels",
    },
    color: {
      options: ["primary", "accent", "success"],
      default: "primary",
      description: "Fallback color for points without a series",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by tooltip coordinates, size legend, and the data table",
    },
  },
  snippet: (values) => `<ScatterChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={benchmarkPoints}
  series={benchmarkSeries}
  width={560}
  height={${values.height}}
  color="var(--shin-${values.color})"
  pointRadius={${values.pointRadius}}
  maxBubbleRadius={${values.maxBubbleRadius}}
  bubbleScale="${values.bubbleScale}"
  showLabelsX={${values.showLabelsX}}
  showLabelsY={${values.showLabelsY}}
  xLabel="Memory footprint"
  yLabel="Speed score"
  showGrid={{ horizontal: true, vertical: ${values.gridMode === "both"} }}${values.legend ? `\n  legend\n  legendPosition="${values.legendPosition}"` : ""}${values.sizeLegend ? "\n  sizeLegend" : ""}${values.interactive ? "" : "\n  interactive={false}"}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value}' : ""}
/>`,
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          Performance vs Memory Footprint
        </Heading>
        <Text variant="muted">
          Bubble plot mapping memory footprint, speed score, and bubble size.
        </Text>
      </div>

      <ScatterChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        data={benchmarkPoints}
        series={benchmarkSeries}
        width={540}
        height={values.height}
        color={values.color}
        pointRadius={values.pointRadius}
        maxBubbleRadius={values.maxBubbleRadius}
        bubbleScale={values.bubbleScale}
        showGrid={{ horizontal: true, vertical: values.gridMode === "both" }}
        showLabelsX={values.showLabelsX}
        showLabelsY={values.showLabelsY}
        xLabel="Memory footprint"
        yLabel="Speed score"
        tooltipXLabel="Memory"
        tooltipYLabel="Speed"
        tooltipZLabel="Size"
        legend={values.legend}
        legendPosition={values.legendPosition}
        sizeLegend={values.sizeLegend}
        interactive={values.interactive}
        formatValue={values.valueFormat === "currency" ? (value: number) => `$${value}` : undefined}
      />
    </>
  ),
});

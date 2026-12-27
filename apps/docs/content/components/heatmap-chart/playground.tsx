"use client";

import { HeatmapChartInteractive } from "@punctul/core/heatmap-chart/interactive";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface HeatmapChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  cellSize: number;
  cellRadius: number;
  gap: number;
  color: "chart-1" | "chart-2" | "chart-3";
  colorScale: "default" | "sequential" | "warm";
  showLabels: boolean;
  highlightEmpty: boolean;
  valueFormat: "number" | "sessions";
}

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const timeSlots = ["Night", "Morning", "Afternoon", "Evening"];

const activityData = [
  { x: "Mon", y: "Night", value: 4 },
  { x: "Mon", y: "Morning", value: 18 },
  { x: "Mon", y: "Afternoon", value: 32 },
  { x: "Mon", y: "Evening", value: 24 },

  { x: "Tue", y: "Night", value: 2 },
  { x: "Tue", y: "Morning", value: 28 },
  { x: "Tue", y: "Afternoon", value: 45 },
  { x: "Tue", y: "Evening", value: 36 },

  { x: "Wed", y: "Night", value: 6 },
  { x: "Wed", y: "Morning", value: 38 },
  { x: "Wed", y: "Afternoon", value: 52 },
  { x: "Wed", y: "Evening", value: 41 },

  { x: "Thu", y: "Night", value: 3 },
  { x: "Thu", y: "Morning", value: 22 },
  { x: "Thu", y: "Afternoon", value: 48 },
  { x: "Thu", y: "Evening", value: 30 },

  { x: "Fri", y: "Night", value: 8 },
  { x: "Fri", y: "Morning", value: 30 },
  { x: "Fri", y: "Afternoon", value: 35 },
  { x: "Fri", y: "Evening", value: 58 },

  { x: "Sat", y: "Night", value: 14 },
  { x: "Sat", y: "Morning", value: 12 },
  { x: "Sat", y: "Afternoon", value: 22 },
  { x: "Sat", y: "Evening", value: 44 },

  { x: "Sun", y: "Night", value: 10 },
  { x: "Sun", y: "Morning", value: 8 },
  { x: "Sun", y: "Afternoon", value: 18 },
  { x: "Sun", y: "Evening", value: 26 },
];

export const Playground = definePlayground<HeatmapChartPlaygroundProps>({
  component: "HeatmapChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    cellSize: {
      min: 16,
      max: 32,
      step: 2,
      default: 24,
      description: "Pixel width and height of each heatmap cell",
    },
    gap: {
      min: 2,
      max: 8,
      step: 1,
      default: 4,
      description: "Grid gap between adjacent cells",
    },
    cellRadius: {
      min: 0,
      max: 8,
      step: 1,
      default: 3,
      description: "Rounded corner radius of each cell",
    },
    colorScale: {
      options: ["default", "sequential", "warm"],
      default: "default",
      description: "Discrete intensity color scale preset",
    },
    showLabels: {
      default: true,
      description: "Show weekday and time-slot axis labels",
    },
    highlightEmpty: {
      default: false,
      description: "Use a visible muted fill for zero-value cells",
    },
    color: {
      demo: true,
      options: ["chart-1", "chart-2", "chart-3"],
      default: "chart-1",
      description: "CSS variable gradient fill color",
    },
    valueFormat: {
      options: ["number", "sessions"],
      default: "number",
      description: "Value formatter used by cell titles, legend, tooltips, and the data table",
    },
  },
  snippet: (values) => `<HeatmapChartInteractive${values.fullWidth ? "\n  fullWidth" : ""}
  data={activityData}
  xLabels={days}
  yLabels={timeSlots}
  cellSize={${values.cellSize}}
  cellRadius={${values.cellRadius}}
  gap={${values.gap}}
  color="var(--shin-${values.color})"${values.colorScale === "sequential" ? '\n  colorScale={["chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5"]}' : values.colorScale === "warm" ? '\n  colorScale={["chart-2", "chart-5", "chart-4"]}' : ""}${values.showLabels ? "" : "\n  showLabels={false}"}${values.highlightEmpty ? '\n  emptyColor="var(--shin-fg-subtle)"' : ""}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "sessions" ? '\n  formatValue={(value) => value + " sessions"}' : ""}
/>`,
  render: (values) => {
    const scale =
      values.colorScale === "sequential"
        ? (["chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5"] as const)
        : values.colorScale === "warm"
          ? (["chart-2", "chart-5", "chart-4"] as const)
          : undefined;

    return (
      <>
        <div>
          <Heading level={4} size="h5">
            Weekly User Activity Heatmap
          </Heading>
          <Text variant="muted">
            2D intensity matrix showing active concurrent sessions by weekday and hour bucket.
          </Text>
        </div>

        <HeatmapChartInteractive
          fullWidth={values.fullWidth}
          accessibleData={values.accessibleData}
          showDataTable={values.showDataTable}
          animate={values.animate}
          data={activityData}
          xLabels={days}
          yLabels={timeSlots}
          cellSize={values.cellSize}
          gap={values.gap}
          cellRadius={values.cellRadius}
          color={`var(--shin-${values.color})`}
          {...(scale ? { colorScale: scale } : {})}
          showLabels={values.showLabels}
          {...(values.highlightEmpty ? { emptyColor: "var(--shin-fg-subtle)" } : {})}
          formatValue={
            values.valueFormat === "sessions" ? (value: number) => `${value} sessions` : undefined
          }
        />
      </>
    );
  },
});

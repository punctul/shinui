import {
  accessibleDataProp,
  animateProp,
  chartStateProps,
  fullWidthProp,
  showDataTableProp,
} from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "heatmap-chart",
  title: "Heatmap Chart",
  description:
    "RSC-safe 2D activity heatmap with discrete color scales and a gradient legend. Use `HeatmapChartInteractive` from `@punctul/core/heatmap-chart/interactive` for hover/tap tooltips.",
  rsc: true,
  npmImport: 'import { HeatmapChart } from "@punctul/core/heatmap-chart";',
  props: [
    fullWidthProp("HeatmapChart"),
    ...chartStateProps("HeatmapChart"),
    accessibleDataProp("HeatmapChart"),
    showDataTableProp("HeatmapChart"),
    animateProp("HeatmapChart"),
    {
      component: "HeatmapChart",
      name: "data",
      type: "HeatmapDataPoint[]",
      required: true,
      description: "Matrix data points: { x, y, value }",
    },
    {
      component: "HeatmapChart",
      name: "xLabels",
      type: "readonly string[]",
      description: "Column labels along X axis (defaults to the unique data[].x values)",
    },
    {
      component: "HeatmapChart",
      name: "yLabels",
      type: "readonly string[]",
      description: "Row labels along Y axis (defaults to the unique data[].y values)",
    },
    {
      component: "HeatmapChart",
      name: "cellSize",
      type: "number",
      defaultValue: "14",
      description: "Pixel width and height of each heatmap cell",
    },
    {
      component: "HeatmapChart",
      name: "gap",
      type: "number",
      defaultValue: "3",
      description: "Spacing between adjacent cells",
    },
    {
      component: "HeatmapChart",
      name: "cellRadius",
      type: "number",
      defaultValue: "2",
      description: "Border radius for heatmap cell rectangles",
    },
    {
      component: "HeatmapChart",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Base color used for calculating intensity alpha scale",
    },
    {
      component: "HeatmapChart",
      name: "showLabels",
      type: "boolean",
      defaultValue: "true",
      description: "Renders row and column text headers",
    },
    {
      component: "HeatmapChart",
      name: "colorScale",
      type: "readonly string[]",
      description:
        "Explicit discrete color steps from low to high intensity (overrides the `color` alpha scale); pair with --shin-chart-seq-1..5 for sequential scales",
    },
    {
      component: "HeatmapChart",
      name: "emptyColor",
      type: "string",
      defaultValue: "'color-mix(in srgb, var(--shin-border) 40%, transparent)'",
      description: "Fill color for cells with zero or missing values",
    },
    {
      component: "HeatmapChart",
      name: "formatValue",
      type: "(value: number) => string",
      description:
        "Formats numeric values in cell titles, legend labels, tooltips, and the accessible data table (default: String(value))",
    },
    {
      component: "HeatmapChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "HeatmapChartInteractive",
      name: "tooltip",
      type: "boolean",
      defaultValue: "true",
      description: "Show the hover/tap tooltip for cells",
    },
    {
      component: "HeatmapChartInteractive",
      name: "formatValue",
      type: "(value: number) => string",
      description:
        "Formats numeric values in cell titles, legend labels, tooltips, and the accessible data table (default: String(value))",
    },
  ],
} satisfies DocItem;

import {
  accessibleDataProp,
  animateProp,
  chartStateProps,
  colorProp,
  fullWidthProp,
} from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "box-plot-chart",
  title: "Box Plot Chart",
  description:
    "Zero-bundle React Server Component (0 KB JS) computing Tukey five-number summaries with whiskers and outlier circles for distribution comparison.",
  rsc: true,
  npmImport: 'import { BoxPlotChart } from "@punctul/core/box-plot-chart";',
  props: [
    fullWidthProp("BoxPlotChart"),
    ...chartStateProps("BoxPlotChart"),
    accessibleDataProp("BoxPlotChart"),
    animateProp("BoxPlotChart"),
    colorProp({ component: "BoxPlotChart" }),
    {
      component: "BoxPlotChart",
      name: "data",
      type: "readonly BoxPlotChartDatum[]",
      required: true,
      description:
        "One raw sample per category: { label: string; values: readonly number[] }; categories without finite values are omitted",
    },
    {
      component: "BoxPlotChart",
      name: "width",
      type: "number",
      defaultValue: "480",
      description: "SVG chart width",
    },
    {
      component: "BoxPlotChart",
      name: "height",
      type: "number",
      defaultValue: "240",
      description: "SVG chart height",
    },
    {
      component: "BoxPlotChart",
      name: "showGrid",
      type: "boolean",
      defaultValue: "true",
      description: "Renders horizontal value grid lines",
    },
    {
      component: "BoxPlotChart",
      name: "showOutliers",
      type: "boolean",
      defaultValue: "true",
      description: "Renders circles for values outside the 1.5 × IQR Tukey fences",
    },
    {
      component: "BoxPlotChart",
      name: "formatValue",
      type: "(value: number) => string",
      description:
        "Locale-independent value formatter for box titles and data-table rows (default: en-US grouping)",
    },
    {
      component: "BoxPlotChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "BoxPlotChart",
      name: "showDataTable",
      type: "boolean",
      defaultValue: "false",
      description: "Renders the accessible data table visibly below the chart",
    },
  ],
} satisfies DocItem;

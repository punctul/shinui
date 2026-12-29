import {
  accessibleDataProp,
  animateProp,
  chartStateProps,
  formatValueProp,
  fullWidthProp,
} from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "bar-chart",
  title: "Bar Chart",
  description:
    "SVG bar chart with rounded bars, vertical or horizontal layout, automatic scale calculation, and hover tooltips.",
  rsc: false,
  npmImport: 'import { BarChart } from "@punctul/core/bar-chart";',
  props: [
    fullWidthProp("BarChart"),
    ...chartStateProps("BarChart"),
    accessibleDataProp("BarChart"),
    animateProp("BarChart"),
    {
      component: "BarChart",
      name: "data",
      type: "readonly (number | ChartDataPoint | Record<string, unknown>)[]",
      required: true,
      description: "Source dataset array",
    },
    {
      component: "BarChart",
      name: "series",
      type: "ChartSeries[]",
      description: "Configured bar series keys, color tokens, and pattern (CVD hatch overlay 1-4)",
    },
    {
      component: "BarChart",
      name: "xKey",
      type: "string",
      description: "Field name in data objects for categorical X labels",
    },
    {
      component: "BarChart",
      name: "barMode",
      type: "'grouped' | 'stacked'",
      defaultValue: "'grouped'",
      description: "Layout mode for multi-series bars",
    },
    {
      component: "BarChart",
      name: "layout",
      type: "'vertical' | 'horizontal'",
      defaultValue: "'vertical'",
      description: "Bar orientation axis",
    },
    {
      component: "BarChart",
      name: "width",
      type: "number",
      defaultValue: "400",
      description: "Chart SVG width",
    },
    {
      component: "BarChart",
      name: "height",
      type: "number",
      defaultValue: "220",
      description: "Chart SVG height",
    },
    {
      component: "BarChart",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Primary bar color token",
    },
    {
      component: "BarChart",
      name: "barRadius",
      type: "number",
      defaultValue: "4",
      description: "Corner border radius for bar rectangles",
    },
    {
      component: "BarChart",
      name: "showGrid",
      type: "boolean | ChartGridConfig",
      defaultValue: "true",
      description: "Renders background dashed grid guidelines",
    },
    {
      component: "BarChart",
      name: "showLabels",
      type: "boolean",
      defaultValue: "true",
      description: "Displays categorical tick labels under bars",
    },
    {
      component: "BarChart",
      name: "xTicksCount",
      type: "number",
      defaultValue: "12",
      description: "Maximum number of visible ticks on X axis",
    },
    {
      component: "BarChart",
      name: "maxPoints",
      type: "number",
      defaultValue: "500",
      description:
        "Maximum bars rendered; larger category datasets are evenly sampled before layout",
    },
    {
      component: "BarChart",
      name: "interactive",
      type: "boolean",
      defaultValue: "true",
      description: "Enables hover highlight and value popover",
    },
    {
      component: "BarChart",
      name: "formatTickX",
      type: "(val: string | number, index: number) => string | number",
      description: "Custom formatter for X-axis tick labels",
    },
    {
      component: "BarChart",
      name: "formatTickY",
      type: "(val: number) => string | number",
      description:
        "Custom formatter for Y-axis tick labels (axis only; legacy fallback for tooltip and reference labels when formatValue is omitted)",
    },
    formatValueProp("BarChart"),
    {
      component: "BarChart",
      name: "legend",
      type: "boolean | ChartLegendProps",
      defaultValue: "false",
      description: "Show chart legend or legend config (auto-enabled when series is provided)",
    },
    {
      component: "BarChart",
      name: "padding",
      type: "ChartPadding",
      description:
        "Outer padding offsets (per-side: top 16, right 16, bottom 32 or 16 when showLabels is false, left 36)",
    },
    {
      component: "BarChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "BarChart",
      name: "showDataTable",
      type: "boolean",
      defaultValue: "false",
      description: "Renders the semantic data table visibly below the chart",
    },
    {
      component: "BarChart",
      name: "referenceLines",
      type: "readonly { value, label?, stroke?, strokeDasharray? }[]",
      description: "Horizontal threshold/target lines on the value axis with optional labels",
    },
    {
      component: "BarChart",
      name: "referenceAreas",
      type: "readonly ChartReferenceArea[]",
      description:
        "Shaded bands with optional labels; axis='y' is the value band and axis='x' the category index in vertical layouts, swapped in horizontal layouts",
    },
    {
      component: "BarChart",
      name: "xDomain",
      type: "readonly [number, number]",
      description: "Controlled absolute source-index range (brush zoom)",
    },
    {
      component: "BarChart",
      name: "onBrushChange",
      type: "(domain: [number, number] | null) => void",
      description:
        "Drag-to-select absolute index range; a plain click clears the domain. Enables the brush overlay",
    },
    {
      component: "BarChart",
      name: "brushLabels",
      type: "{ instructions?: string; visibleRange?: (from: number, to: number) => string }",
      description: "Localized screen-reader instructions and range announcement for the brush",
    },
    {
      component: "BarChart",
      name: "syncId",
      type: "string",
      description: "Shares the hover crosshair/index across charts with the same id",
    },
  ],
} satisfies DocItem;

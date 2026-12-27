import {
  accessibleDataProp,
  animateProp,
  chartStateProps,
  formatValueProp,
  fullWidthProp,
} from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "waterfall-chart",
  title: "Waterfall Chart",
  description:
    "RSC-safe waterfall chart that accumulates signed deltas into floating bars with connectors showing how each step moves a running total.",
  rsc: true,
  npmImport: 'import { WaterfallChart } from "@punctul/core/waterfall-chart";',
  props: [
    fullWidthProp("WaterfallChart"),
    ...chartStateProps("WaterfallChart"),
    accessibleDataProp("WaterfallChart"),
    animateProp("WaterfallChart"),
    {
      component: "WaterfallChart",
      name: "data",
      type: "readonly WaterfallChartDatum[]",
      required: true,
      description:
        "Ordered steps: { label: string; value: number }, where value is the signed change applied to the running total",
    },
    {
      component: "WaterfallChart",
      name: "width",
      type: "number",
      defaultValue: "480",
      description: "SVG chart width",
    },
    {
      component: "WaterfallChart",
      name: "height",
      type: "number",
      defaultValue: "240",
      description: "SVG chart height",
    },
    {
      component: "WaterfallChart",
      name: "increaseColor",
      type: "ShinColorProp",
      defaultValue: "'success'",
      description: "Bar color for positive deltas",
    },
    {
      component: "WaterfallChart",
      name: "decreaseColor",
      type: "ShinColorProp",
      defaultValue: "'danger'",
      description: "Bar color for negative deltas",
    },
    {
      component: "WaterfallChart",
      name: "showGrid",
      type: "boolean",
      defaultValue: "true",
      description: "Renders horizontal value grid lines",
    },
    {
      component: "WaterfallChart",
      name: "showLabels",
      type: "boolean",
      defaultValue: "true",
      description: "Renders category labels under the bars",
    },
    formatValueProp("WaterfallChart", {
      description:
        "Formats numeric changes and cumulative totals in bar titles and the accessible data table (default: String(value))",
    }),
    {
      component: "WaterfallChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "WaterfallChart",
      name: "showDataTable",
      type: "boolean",
      defaultValue: "false",
      description: "Renders the accessible data table visibly below the chart",
    },
  ],
} satisfies DocItem;

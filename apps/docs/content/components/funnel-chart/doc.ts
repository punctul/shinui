import {
  accessibleDataProp,
  animateProp,
  chartStateProps,
  formatValueProp,
  fullWidthProp,
  showDataTableProp,
} from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "funnel-chart",
  title: "Funnel Chart",
  description:
    "RSC-safe funnel chart with trapezoidal stages and automatic drop-off and retention labels.",
  rsc: true,
  npmImport: 'import { FunnelChart } from "@punctul/core/funnel-chart";',
  props: [
    fullWidthProp("FunnelChart"),
    ...chartStateProps("FunnelChart"),
    accessibleDataProp("FunnelChart"),
    showDataTableProp("FunnelChart"),
    animateProp("FunnelChart"),
    {
      component: "FunnelChart",
      name: "data",
      type: "readonly FunnelStage[]",
      required: true,
      description:
        "Stage progression data array: { label: string; value: number; color?: string; pattern?: 1 | 2 | 3 | 4 }",
    },
    {
      component: "FunnelChart",
      name: "width",
      type: "number",
      defaultValue: "480",
      description: "SVG chart width",
    },
    {
      component: "FunnelChart",
      name: "height",
      type: "number",
      defaultValue: "280",
      description: "SVG chart height",
    },
    {
      component: "FunnelChart",
      name: "gap",
      type: "number",
      defaultValue: "4",
      description: "Pixel spacing between consecutive funnel tiers",
    },
    {
      component: "FunnelChart",
      name: "showPercentages",
      type: "boolean",
      defaultValue: "true",
      description: "Renders drop-off conversion percentages relative to top stage",
    },
    {
      component: "FunnelChart",
      name: "color",
      type: "string",
      description: "Primary theme gradient color",
    },
    {
      component: "FunnelChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    formatValueProp("FunnelChart", {
      description:
        "Formats numeric values in stage badges, titles, and the accessible data table (default: String(value))",
    }),
  ],
} satisfies DocItem;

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
  slug: "donut-chart",
  title: "Donut & Ring Chart",
  description:
    "RSC-safe donut chart for single-value progress rings or multi-segment category distributions.",
  rsc: true,
  npmImport: 'import { DonutChart } from "@punctul/core/donut-chart";',
  props: [
    fullWidthProp("DonutChart"),
    ...chartStateProps("DonutChart"),
    accessibleDataProp("DonutChart"),
    showDataTableProp("DonutChart"),
    animateProp("DonutChart"),
    {
      component: "DonutChart",
      name: "value",
      type: "number",
      description: "Numeric value for single-gauge donut",
    },
    {
      component: "DonutChart",
      name: "total",
      type: "number",
      defaultValue: "100",
      description: "Total denominator for calculating percentage",
    },
    {
      component: "DonutChart",
      name: "segments",
      type: "DonutSegment[]",
      description:
        "Multi-segment slice definitions: { label, value, color, pattern? }; pattern (1-4) adds a dashed/dotted ring texture and legend hatch",
    },
    {
      component: "DonutChart",
      name: "size",
      type: "number",
      defaultValue: "160",
      description: "Diameter width and height of the donut in pixels",
    },
    {
      component: "DonutChart",
      name: "strokeWidth",
      type: "number",
      defaultValue: "14",
      description: "Thickness of the donut ring stroke",
    },
    {
      component: "DonutChart",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Color for single-value donut ring",
    },
    {
      component: "DonutChart",
      name: "centerContent",
      type: "ReactNode",
      description: "Custom UI rendered inside the hollow center hole",
    },
    {
      component: "DonutChart",
      name: "showLegend",
      type: "boolean",
      defaultValue: "auto (true with segments)",
      description: "Render the visual legend; defaults to on for multi-segment data",
    },
    {
      component: "DonutChart",
      name: "legendPosition",
      type: "'top' | 'bottom' | 'left' | 'right'",
      defaultValue: "'bottom'",
      description: "Placement of the legend relative to the ring",
    },
    {
      component: "DonutChart",
      name: "legendIndicator",
      type: "'dot' | 'line' | 'rect'",
      defaultValue: "'dot'",
      description: "Legend marker shape",
    },
    formatValueProp("DonutChart", {
      description:
        "Formats raw numeric values in the accessible data table (default: String(value)); legend percentages stay derived",
    }),
    {
      component: "DonutChart",
      name: "ariaLabel",
      type: "string",
      defaultValue: "'Donut chart'",
      description: "Accessible label for the chart SVG",
    },
  ],
} satisfies DocItem;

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
  slug: "radial-bar-chart",
  title: "Radial Bar Chart",
  description: "RSC-safe concentric circular progress arcs with CSS transitions.",
  rsc: true,
  npmImport: 'import { RadialBarChart } from "@punctul/core/radial-bar-chart";',
  props: [
    fullWidthProp("RadialBarChart"),
    ...chartStateProps("RadialBarChart"),
    accessibleDataProp("RadialBarChart"),
    showDataTableProp("RadialBarChart"),
    animateProp("RadialBarChart"),
    {
      component: "RadialBarChart",
      name: "data",
      type: "readonly RadialBarItem[]",
      required: true,
      description:
        "Concentric circular progress series: { label: string; value: number; max?: number; color?: string; pattern?: 1 | 2 | 3 | 4 }",
    },
    {
      component: "RadialBarChart",
      name: "size",
      type: "number",
      defaultValue: "200",
      description: "SVG chart width and height",
    },
    {
      component: "RadialBarChart",
      name: "strokeWidth",
      type: "number",
      defaultValue: "12",
      description: "Thickness of each concentric bar track",
    },
    {
      component: "RadialBarChart",
      name: "gap",
      type: "number",
      defaultValue: "4",
      description: "Spacing between adjacent concentric rings",
    },
    {
      component: "RadialBarChart",
      name: "showLegend",
      type: "boolean",
      defaultValue: "false",
      description: "Displays the series legend with percentage badges",
    },
    {
      component: "RadialBarChart",
      name: "legendPosition",
      type: "'top' | 'bottom' | 'left' | 'right'",
      defaultValue: "'bottom'",
      description: "Placement of the legend relative to the rings",
    },
    {
      component: "RadialBarChart",
      name: "legendIndicator",
      type: "'dot' | 'line' | 'rect'",
      defaultValue: "'dot'",
      description: "Legend marker shape",
    },
    formatValueProp("RadialBarChart", {
      description:
        "Formats raw numeric values in the accessible data table (default: String(value)); legend percentages stay derived",
    }),
    {
      component: "RadialBarChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
  ],
} satisfies DocItem;

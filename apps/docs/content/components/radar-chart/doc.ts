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
  slug: "radar-chart",
  title: "Radar Chart",
  description:
    "RSC-safe radar chart with concentric polygon levels, radial spokes, and multi-series data.",
  rsc: true,
  npmImport: 'import { RadarChart } from "@punctul/core/radar-chart";',
  props: [
    fullWidthProp("RadarChart"),
    ...chartStateProps("RadarChart"),
    accessibleDataProp("RadarChart"),
    showDataTableProp("RadarChart"),
    animateProp("RadarChart"),
    {
      component: "RadarChart",
      name: "data",
      type: "readonly RadarPoint[]",
      description: "Radial metrics dataset: { label: string; value: number }",
    },
    {
      component: "RadarChart",
      name: "series",
      type: "readonly RadarSeries[]",
      description:
        "Metric series to plot on radar spider web: { name: string; data: number[]; color?: string; dash?: string; pattern?: 1 | 2 | 3 | 4 }",
    },
    {
      component: "RadarChart",
      name: "dash",
      type: "string",
      description: 'Stroke dash array applied to single-series `data` polygons (e.g. "6 4")',
    },
    {
      component: "RadarChart",
      name: "pattern",
      type: "1 | 2 | 3 | 4",
      description:
        "CVD hatch overlay clipped to single-series `data` polygons; multi-series use `series[].pattern`",
    },
    {
      component: "RadarChart",
      name: "labels",
      type: "readonly string[]",
      description:
        "Categorical spokes around the perimeter (defaults to data[].label; e.g. ['Speed', 'Power', 'Range'])",
    },
    {
      component: "RadarChart",
      name: "size",
      type: "number",
      defaultValue: "300",
      description: "Width and height of the radar chart viewBox",
    },
    {
      component: "RadarChart",
      name: "levels",
      type: "number",
      defaultValue: "4",
      description: "Number of concentric polygonal grid rings",
    },
    {
      component: "RadarChart",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Primary polygon perimeter and vertex color",
    },
    {
      component: "RadarChart",
      name: "fillOpacity",
      type: "number",
      defaultValue: "0.25",
      description: "Internal polygon fill transparency",
    },
    {
      component: "RadarChart",
      name: "showLabels",
      type: "boolean",
      defaultValue: "true",
      description: "Displays spoke attribute names around boundary",
    },
    {
      component: "RadarChart",
      name: "showDots",
      type: "boolean",
      defaultValue: "true",
      description: "Renders dots at data points",
    },
    {
      component: "RadarChart",
      name: "max",
      type: "number",
      description:
        "Maximum domain value used to normalize polygon radii (falls back to the max value in data)",
    },
    formatValueProp("RadarChart", {
      description:
        "Formats numeric metric values in the accessible data table (default: String(value)); axis labels stay categorical",
    }),
    {
      component: "RadarChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
  ],
} satisfies DocItem;

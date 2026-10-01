import { accessibleDataProp, animateProp, chartStateProps, fullWidthProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "radar-chart",
  title: "Radar Chart",
  description:
    "Zero-bundle React Server Component (0 KB JS) rendering spider/web diagrams with concentric polygon levels, radial spokes, and multi-series capabilities.",
  rsc: true,
  npmImport: 'import { RadarChart } from "@punctul/core/radar-chart";',
  props: [
    fullWidthProp("RadarChart"),
    ...chartStateProps("RadarChart"),
    accessibleDataProp("RadarChart"),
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
        "Metric series to plot on radar spider web: { name: string; data: number[]; color?: string }",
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
    {
      component: "RadarChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
  ],
} satisfies DocItem;

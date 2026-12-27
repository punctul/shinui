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
  slug: "gauge-chart",
  title: "Gauge Chart",
  description:
    "RSC-safe radial gauge chart with configurable sweep angles (180°–300°) and threshold zones.",
  rsc: true,
  npmImport: 'import { GaugeChart } from "@punctul/core/gauge-chart";',
  props: [
    fullWidthProp("GaugeChart"),
    ...chartStateProps("GaugeChart", { empty: false }),
    accessibleDataProp("GaugeChart"),
    showDataTableProp("GaugeChart"),
    animateProp("GaugeChart"),
    {
      component: "GaugeChart",
      name: "value",
      type: "number",
      required: true,
      description: "Current gauge needle or arc value",
    },
    {
      component: "GaugeChart",
      name: "min",
      type: "number",
      defaultValue: "0",
      description: "Minimum scale value",
    },
    {
      component: "GaugeChart",
      name: "max",
      type: "number",
      defaultValue: "100",
      description: "Maximum scale value",
    },
    {
      component: "GaugeChart",
      name: "size",
      type: "number",
      defaultValue: "180",
      description: "Diameter width of gauge arc",
    },
    {
      component: "GaugeChart",
      name: "strokeWidth",
      type: "number",
      defaultValue: "14",
      description: "Thickness of the gauge arc band",
    },
    {
      component: "GaugeChart",
      name: "sweepAngle",
      type: "number",
      defaultValue: "240",
      description:
        "Angular sweep range in degrees (e.g. 180 for semi-circle, 240 for standard speedometer)",
    },
    {
      component: "GaugeChart",
      name: "showThresholdTicks",
      type: "boolean",
      defaultValue: "true",
      description: "Draw the small tick marks across the arc at each threshold value",
    },
    {
      component: "GaugeChart",
      name: "thresholdTickOverhang",
      type: "number",
      defaultValue: "2",
      description:
        "Extra tick length around the stroke in pixels; the outer edge is clamped inside the SVG box",
    },
    {
      component: "GaugeChart",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Default arc color",
    },
    {
      component: "GaugeChart",
      name: "thresholds",
      type: "readonly GaugeThreshold[]",
      description:
        "Color zones where each threshold is a lower bound { value: number; color: string }; the color of the highest threshold whose value <= current value is used (thresholds act as lower bounds, not upper bounds)",
    },
    {
      component: "GaugeChart",
      name: "centerContent",
      type: "ReactNode",
      description: "Custom label or value readout rendered at the center",
    },
    formatValueProp("GaugeChart", {
      description:
        "Formats numeric values and bounds in the aria-label, caption, and accessible data table (default: String(value))",
    }),
    {
      component: "GaugeChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
  ],
} satisfies DocItem;

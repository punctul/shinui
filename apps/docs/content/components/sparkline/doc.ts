import type { DocItem } from "../../types";

export const doc = {
  slug: "sparkline",
  title: "Sparkline",
  description:
    "Ultra-compact React Server Component for inline metric trends, KPI cards, and data table cells with zero JavaScript runtime.",
  rsc: true,
  npmImport: 'import { Sparkline } from "@punctul/core/sparkline";',
  props: [
    {
      component: "Sparkline",
      name: "data",
      type: "readonly (number | ChartDataPoint)[]",
      required: true,
      description: "Array of numeric values for inline micro-chart rendering",
    },
    {
      component: "Sparkline",
      name: "width",
      type: "number",
      defaultValue: "120",
      description: "Width in pixels (ideal for table cells and stat cards)",
    },
    {
      component: "Sparkline",
      name: "height",
      type: "number",
      defaultValue: "36",
      description: "Height in pixels",
    },
    {
      component: "Sparkline",
      name: "fullWidth",
      type: "boolean",
      defaultValue: "false",
      description:
        "Stretch the chart to fill its container width; height follows the design width/height ratio",
    },
    {
      component: "Sparkline",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Stroke line and gradient color",
    },
    {
      component: "Sparkline",
      name: "strokeWidth",
      type: "number",
      defaultValue: "2",
      description: "Path stroke width in pixels",
    },
    {
      component: "Sparkline",
      name: "curve",
      type: "'linear' | 'monotone'",
      defaultValue: "'monotone'",
      description: "Curve smoothing method",
    },
    {
      component: "Sparkline",
      name: "showArea",
      type: "boolean",
      defaultValue: "true",
      description: "Renders gradient area fill under line",
    },
    {
      component: "Sparkline",
      name: "showPoints",
      type: "boolean",
      defaultValue: "false",
      description: "Renders a dot at the last data point only (not at both ends)",
    },
    {
      component: "Sparkline",
      name: "ariaLabel",
      type: "string",
      description:
        "Accessible label for the sparkline SVG (falls back to the aria-label attribute, then to `Trend chart from <min> to <max>`)",
    },
    {
      component: "Sparkline",
      name: "animate",
      type: "boolean",
      defaultValue: "true",
      description:
        "Draws the series in on mount; automatically disabled under prefers-reduced-motion",
    },
  ],
} satisfies DocItem;

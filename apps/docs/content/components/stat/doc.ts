import type { DocItem } from "../../types";

export const doc = {
  slug: "stat",
  title: "Stat & Metric",
  description:
    "KPI metric card with tabular numeric values, trend indicators (up/down/neutral), and optional sparkline integration.",
  rsc: true,
  npmImport: 'import { Stat } from "@punctul/core/stat";',
  props: [
    {
      component: "Stat",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Card padding and typography density scale",
    },
    {
      component: "Stat",
      name: "color",
      type: "ShinColorProp",
      description:
        "Semantic intent token (primary, accent, success, etc.) or a custom CSS color for the card theme.",
    },
    {
      component: "StatLabel",
      name: "children",
      type: "ReactNode",
      description: "Metric label title (e.g. 'Monthly Revenue')",
    },
    {
      component: "StatValue",
      name: "unit",
      type: "string",
      description: "Unit suffix or prefix (e.g. '$', '%', 'ms')",
    },
    {
      component: "StatValue",
      name: "color",
      type: "ShinColorProp",
      description: "Semantic intent token or custom CSS color for highlighted metric text",
    },
    {
      component: "StatValue",
      name: "animate",
      type: "boolean",
      defaultValue: "false",
      description: "Play opt-in slide-in update feedback when the value changes",
    },
    {
      component: "StatTrend",
      name: "trend",
      type: "'up' | 'down' | 'neutral'",
      required: true,
      description: "Trend direction icon and color indicator",
    },
    {
      component: "StatTrend",
      name: "value",
      type: "string | number",
      required: true,
      description: "Percentage or delta change amount (e.g. '+14.2%')",
    },
    {
      component: "StatTrend",
      name: "color",
      type: "ShinColorProp",
      description: "Semantic intent token or custom CSS color override for trend pill indicator",
    },
    {
      component: "StatTrend",
      name: "animate",
      type: "boolean",
      defaultValue: "false",
      description: "Play opt-in slide-in update feedback when the trend value changes",
    },
    {
      component: "StatTrend",
      name: "icon",
      type: "ReactNode",
      description: "Replaces the default up/down arrow icon entirely",
    },
    {
      component: "StatTrend",
      name: "trendLabel",
      type: "string",
      description: "Overrides the screen-reader direction label (e.g. 'Increased', 'Decreased')",
    },
    {
      component: "StatHelpText",
      name: "children",
      type: "ReactNode",
      description: "Comparison context sub-text (e.g. 'vs last month')",
    },
    {
      component: "StatChart",
      name: "children",
      type: "ReactNode",
      description:
        "Sparkline or micro-chart slot (Stat.Chart) — a plain container with no extra props",
    },
    {
      component: "StatRoot",
      name: "…native props",
      type: "ComponentProps<'div'>",
      description: "Underlying root element, also exposed as Stat.Root",
    },
  ],
} satisfies DocItem;

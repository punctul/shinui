import { formatValueProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "sankey-chart",
  title: "Sankey Chart",
  description:
    "Layered flow diagram for budgets, funnels, and journeys. Pure SVG with proportional ribbons and a hidden data table.",
  rsc: true,
  npmImport: 'import { SankeyChart } from "@punctul/core/sankey-chart";',
  props: [
    {
      component: "SankeyChart",
      name: "nodes",
      type: "readonly SankeyChartNode[]",
      description:
        "Flow nodes with unique `id`, optional `label`, per-node `color`, and optional `pattern` (1-4) hatch overlay on the node bar",
    },
    {
      component: "SankeyChart",
      name: "links",
      type: "readonly SankeyChartLink[]",
      description:
        "Directed links (`source`, `target`, positive `value`). Cycles are tolerated; backward links are dropped.",
    },
    {
      component: "SankeyChart",
      name: "width",
      type: "number",
      defaultValue: "560",
      description: "SVG viewBox width in pixels",
    },
    {
      component: "SankeyChart",
      name: "height",
      type: "number",
      defaultValue: "280",
      description: "SVG height in pixels",
    },
    {
      component: "SankeyChart",
      name: "nodeWidth",
      type: "number",
      defaultValue: "14",
      description: "Node bar width in pixels",
    },
    {
      component: "SankeyChart",
      name: "nodePadding",
      type: "number",
      defaultValue: "8",
      description: "Vertical gap between nodes in the same layer",
    },
    {
      component: "SankeyChart",
      name: "color",
      type: "ShinColorProp",
      description: "Fallback node/link color; per-node `color` wins, otherwise the series palette",
    },
    formatValueProp("SankeyChart", {
      description:
        "Formats numeric flow and node values in titles and the accessible data table (default: String(value))",
    }),
    {
      component: "SankeyChart",
      name: "showLabels",
      type: "boolean",
      defaultValue: "true",
      description: "Render node labels beside the bars",
    },
    {
      component: "SankeyChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "SankeyChart",
      name: "animate",
      type: "boolean",
      defaultValue: "true",
      description: "Fade/scale marks in on mount; disabled under prefers-reduced-motion",
    },
    {
      component: "SankeyChart",
      name: "accessibleData",
      type: "boolean",
      defaultValue: "true",
      description: "Render a visually hidden data table mirroring the flows",
    },
    {
      component: "SankeyChart",
      name: "showDataTable",
      type: "boolean",
      defaultValue: "false",
      description: "Render the accessible data table visibly below the chart",
    },
    {
      component: "SankeyChart",
      name: "fullWidth",
      type: "boolean",
      defaultValue: "false",
      description: "Stretch to the container width and keep the design aspect ratio",
    },
    {
      component: "SankeyChart",
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "Render the shared loading placeholder",
    },
    {
      component: "SankeyChart",
      name: "error",
      type: "ReactNode",
      description: "Render the shared error placeholder",
    },
    {
      component: "SankeyChart",
      name: "emptyContent",
      type: "ReactNode",
      description: "Custom message for the empty state",
    },
  ],
} satisfies DocItem;

import { accessibleDataProp, animateProp, chartStateProps, fullWidthProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "treemap-chart",
  title: "Treemap Chart",
  description:
    "Zero-bundle React Server Component (0 KB JS) calculating squarified 2D rectangular partitions for hierarchical asset and storage visualization.",
  rsc: true,
  npmImport: 'import { TreemapChart } from "@punctul/core/treemap-chart";',
  props: [
    fullWidthProp("TreemapChart"),
    ...chartStateProps("TreemapChart"),
    accessibleDataProp("TreemapChart"),
    animateProp("TreemapChart"),
    {
      component: "TreemapChart",
      name: "data",
      type: "readonly TreemapDataItem[]",
      required: true,
      description:
        "Hierarchical data nodes: { label: string; value: number; color?: string; [key: string]: unknown }",
    },
    {
      component: "TreemapChart",
      name: "width",
      type: "number",
      defaultValue: "480",
      description: "SVG chart width",
    },
    {
      component: "TreemapChart",
      name: "height",
      type: "number",
      defaultValue: "260",
      description: "SVG chart height",
    },
    {
      component: "TreemapChart",
      name: "gap",
      type: "number",
      defaultValue: "3",
      description: "Pixel gap between nested squarified treemap cells",
    },
    {
      component: "TreemapChart",
      name: "borderRadius",
      type: "number",
      defaultValue: "4",
      description: "Border radius of each rectangle tile",
    },
    {
      component: "TreemapChart",
      name: "showLabels",
      type: "boolean",
      defaultValue: "true",
      description: "Renders label and percentage text inside tiles that fit",
    },
    {
      component: "TreemapChart",
      name: "color",
      type: "string",
      description:
        "Fallback tile color when data items omit color (falls back to the DEFAULT_TREEMAP_COLORS palette)",
    },
    {
      component: "TreemapChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "TreemapChart",
      name: "formatValue",
      type: "(value: number) => string",
      description:
        "Locale-independent value formatter for tile sublabels (default: en-US grouping)",
    },
  ],
} satisfies DocItem;

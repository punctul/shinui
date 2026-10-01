import type { DocItem } from "../../types";

export const doc = {
  slug: "virtual-grid",
  title: "VirtualGrid",
  description:
    "Row-virtualized responsive grid for large datasets (galleries, card grids, dashboards). Columns adapt to the measured container width; only visible rows render.",
  rsc: false,
  npmImport: 'import { VirtualGrid } from "@punctul/core/virtual-list";',
  props: [
    {
      component: "VirtualGrid",
      name: "data",
      type: "readonly T[]",
      required: true,
      description: "Items rendered as grid cells",
    },
    {
      component: "VirtualGrid",
      name: "minItemWidth / maxColumns",
      type: "number / number",
      defaultValue: "220 / 6",
      description: "Responsive column calculation bounds",
    },
    {
      component: "VirtualGrid",
      name: "columns",
      type: "number",
      description: "Fixed column count (overrides responsive calculation)",
    },
    {
      component: "VirtualGrid",
      name: "rowHeight / gap",
      type: "number / number",
      defaultValue: "180 / 16",
      description: "Row geometry in pixels",
    },
    {
      component: "VirtualGrid",
      name: "children",
      type: "(item, index, { row, column }) => ReactNode",
      required: true,
      description: "Render prop for visible cells",
    },
    {
      component: "VirtualGrid",
      name: "overscan",
      type: "number",
      defaultValue: "2",
      description: "Rows rendered beyond the visible viewport",
    },
    {
      component: "VirtualGrid",
      name: "emptyContent",
      type: "ReactNode",
      description: "Fallback content rendered when the data array is empty",
    },
    {
      component: "VirtualGrid",
      name: "label",
      type: "string",
      defaultValue: "'Scrollable grid'",
      description: "Accessible name for the scrollable grid region",
    },
  ],
} satisfies DocItem;

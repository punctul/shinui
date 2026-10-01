import type { DocItem } from "../../types";

export const doc = {
  slug: "description-list",
  title: "DescriptionList",
  description:
    "Semantic key/value metadata list backed by native <dl>/<dt>/<dd> markup, with horizontal or stacked rows, density scales, and optional dividers. Pure React Server Component.",
  rsc: true,
  npmImport: 'import { DescriptionList } from "@punctul/core/description-list";',
  props: [
    {
      component: "DescriptionList",
      name: "orientation",
      type: "'vertical' | 'horizontal'",
      defaultValue: "'vertical'",
      description:
        "Stack term above description or place them on one row; horizontal rows collapse to stacked below 40rem",
    },
    {
      component: "DescriptionList",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Row padding and term/description gap scale",
    },
    {
      component: "DescriptionList",
      name: "divided",
      type: "boolean",
      defaultValue: "false",
      description: "Draw a separator between adjacent rows",
    },
    {
      component: "DescriptionListItem",
      name: "children",
      type: "ReactNode",
      description:
        "One DescriptionListTerm and DescriptionListDescription pair; renders a grouping <div> inside the <dl>",
    },
    {
      component: "DescriptionListTerm",
      name: "children",
      type: "ReactNode",
      description: "Native <dt> label for the value",
    },
    {
      component: "DescriptionListDescription",
      name: "children",
      type: "ReactNode",
      description: "Native <dd> value for the term",
    },
  ],
} satisfies DocItem;

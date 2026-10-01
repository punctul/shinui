import type { DocItem } from "../../types";

export const doc = {
  slug: "list",
  title: "List",
  description:
    "Semantic unordered and ordered content lists with token-driven markers, density, tone, and horizontal wrapping. React Server Component — for 100k-row virtualization use VirtualList from @punctul/core/virtual-list.",
  rsc: true,
  npmImport: 'import { List, ListItem } from "@punctul/core/list";',
  props: [
    {
      component: "List",
      name: "as",
      type: "'ul' | 'ol'",
      defaultValue: "'ul'",
      description: "Semantic root element; use ol when order matters",
    },
    {
      component: "List",
      name: "marker",
      type: "'none' | 'disc' | 'decimal'",
      description:
        "Marker treatment. Defaults to disc for ul and decimal for ol; none removes the marker while preserving role=list",
    },
    {
      component: "List",
      name: "orientation",
      type: "'vertical' | 'horizontal'",
      defaultValue: "'vertical'",
      description: "Vertical stack or wrapping horizontal flow for inline items",
    },
    {
      component: "List",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Gap between list items",
    },
    {
      component: "List",
      name: "tone",
      type: "'default' | 'muted'",
      defaultValue: "'default'",
      description: "Text tone for items and markers",
    },
    {
      component: "List",
      name: "size",
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: "Typographic scale for list content",
    },
    {
      component: "ListItem",
      name: "children",
      type: "ReactNode",
      description: "Item content; nested List elements are supported",
    },
  ],
} satisfies DocItem;

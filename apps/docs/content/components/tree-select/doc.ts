import type { DocItem } from "../../types";

export const doc = {
  slug: "tree-select",
  title: "TreeSelect",
  description:
    "Hierarchical option picker that flattens a tree into a native single-select with indented labels. Native limitation: no search, multi-select, collapsible branches, or cascading disabled state.",
  rsc: true,
  npmImport: 'import { TreeSelect } from "@punctul/core/tree-select";',
  props: [
    {
      component: "TreeSelect",
      name: "data",
      type: "readonly TreeSelectOption[]",
      required: true,
      description:
        "Option tree flattened depth-first; each node is { value, label, disabled?, children? }, order preserved",
    },
    {
      component: "TreeSelect",
      name: "indent",
      type: "string",
      defaultValue: "two non-breaking spaces",
      description:
        "Per-depth label prefix. Labels are padded because native <option> cannot nest markup",
    },
    {
      component: "TreeSelect",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual skin of the shared control surface",
    },
  ],
} satisfies DocItem;

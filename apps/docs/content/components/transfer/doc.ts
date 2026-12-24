import { densityProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "transfer",
  title: "Transfer",
  description:
    "Dual-panel list for moving items between available and selected sets with checked-item controls.",
  rsc: false,
  npmImport: 'import { Transfer } from "@punctul/core/transfer";',
  props: [
    {
      component: "Transfer",
      name: "data",
      type: "readonly TransferItem[]",
      required: true,
      description:
        "Items to split on both panels; each item is { value, label, disabled? } and display order is preserved",
    },
    {
      component: "Transfer",
      name: "value",
      type: "readonly string[]",
      description: "Controlled values that belong to the right-hand selected panel",
    },
    {
      component: "Transfer",
      name: "defaultValue",
      type: "readonly string[]",
      description: "Initial selected values for uncontrolled usage",
    },
    {
      component: "Transfer",
      name: "onValueChange",
      type: "(value: string[]) => void",
      description:
        "Called with a new value array after moving items; the source array is never mutated",
    },
    {
      component: "Transfer",
      name: "titles",
      type: "readonly [ReactNode, ReactNode]",
      defaultValue: "['Available', 'Selected']",
      description: "Panel headings for the left and right lists",
    },
    {
      component: "Transfer",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables every checkbox and move action",
    },
    densityProp({ component: "Transfer" }),
    {
      component: "Transfer",
      name: "ariaLabel",
      type: "string",
      defaultValue: "'Transfer'",
      description: "Accessible name for the root group",
    },
    {
      component: "Transfer",
      name: "moveRightLabel",
      type: "string",
      defaultValue: "'Move selected right'",
      description: "Accessible label for the move-right button",
    },
    {
      component: "Transfer",
      name: "moveLeftLabel",
      type: "string",
      defaultValue: "'Move selected left'",
      description: "Accessible label for the move-left button",
    },
    {
      component: "Transfer",
      name: "emptyLeftLabel",
      type: "string",
      defaultValue: "'No items available'",
      description: "Empty-state text shown when the source panel has no items",
    },
    {
      component: "Transfer",
      name: "emptyRightLabel",
      type: "string",
      defaultValue: "'No items selected'",
      description: "Empty-state text shown when the selected panel has no items",
    },
  ],
} satisfies DocItem;

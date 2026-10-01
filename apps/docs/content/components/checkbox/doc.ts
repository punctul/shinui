import type { DocItem } from "../../types";

export const doc = {
  slug: "checkbox",
  title: "Checkbox",
  description:
    "Accessible native checkbox supporting intermediate/indeterminate state, density scales, and custom SVG icons.",
  rsc: false,
  npmImport: 'import { Checkbox } from "@punctul/core/checkbox";',
  props: [
    {
      component: "Checkbox",
      name: "checked",
      type: "boolean",
      description: "Controlled checked state",
    },
    {
      component: "Checkbox",
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "Initial uncontrolled checked state",
    },
    {
      component: "Checkbox",
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: "Partially-selected dash state for nested groups",
    },
    {
      component: "Checkbox",
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      description: "Callback invoked when state changes",
    },
    {
      component: "Checkbox",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables interaction and dims control",
    },
    {
      component: "Checkbox",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Box size and padding scale",
    },
    {
      component: "Checkbox",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description:
        "Semantic intent token (primary, accent, success, etc.) or custom CSS color for checked/indeterminate state (0 KB inline styles for tokens)",
    },
    {
      component: "Checkbox",
      name: "label",
      type: "ReactNode",
      description: "Accessible text label for the checkbox",
    },
    {
      component: "Checkbox",
      name: "description",
      type: "ReactNode",
      description: "Sub-label guidance information",
    },
    {
      component: "Checkbox",
      name: "error",
      type: "ReactNode",
      description: "Invalid validation state or error message",
    },
  ],
} satisfies DocItem;

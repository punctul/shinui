import type { DocItem } from "../../types";

export const doc = {
  slug: "switch",
  title: "Switch",
  description:
    "Accessible toggle switch based on native <input type='checkbox' role='switch'> with smooth CSS spring transitions. The native input carries name/required and FormField aria wiring; compose FormField + FormMessage for description/error text.",
  rsc: false,
  npmImport: 'import { Switch } from "@punctul/core/switch";',
  props: [
    {
      component: "Switch",
      name: "checked",
      type: "boolean",
      description: "Controlled boolean checked state",
    },
    {
      component: "Switch",
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "Initial uncontrolled checked state",
    },
    {
      component: "Switch",
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      description: "Callback fired when switch is toggled",
    },
    {
      component: "Switch",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables interaction and applies muted opacity",
    },
    {
      component: "Switch",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Size scale for thumb and track",
    },
    {
      component: "Switch",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description:
        "Semantic intent token (primary, accent, success, etc.) or custom CSS color for the active track (0 KB inline styles for tokens)",
    },
    {
      component: "Switch",
      name: "label",
      type: "ReactNode",
      description: "Accessible inline text label accompanying switch",
    },
  ],
} satisfies DocItem;

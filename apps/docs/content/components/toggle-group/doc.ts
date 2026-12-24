import type { DocItem } from "../../types";

export const doc = {
  slug: "toggle-group",
  title: "ToggleGroup",
  description:
    "Segmented buttons for non-form choices (views, filters, toolbars) with arrow-key roving focus. Semantic form choices belong in RadioGroup; on/off options in Switch.",
  rsc: false,
  npmImport: 'import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";',
  props: [
    {
      component: "ToggleGroup",
      name: "type",
      type: "'single' | 'multiple'",
      defaultValue: "'single'",
      description: "One value at a time, or an independent set",
    },
    {
      component: "ToggleGroup",
      name: "value / defaultValue / onValueChange",
      type: "string | readonly string[]",
      description: "Controlled and uncontrolled selection",
    },
    {
      component: "ToggleGroup",
      name: "orientation",
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: "Layout and arrow-key navigation direction",
    },
    {
      component: "ToggleGroup",
      name: "variant",
      type: "'soft' | 'outline' | 'ghost'",
      defaultValue: "'soft'",
      description:
        "Track chrome: filled soft surface, single outline border, or borderless ghost track for toolbars",
    },
    {
      component: "ToggleGroup",
      name: "indicator",
      type: "'none' | 'sliding'",
      defaultValue: "'none'",
      description:
        "Opt-in sliding active indicator (single type only; ignored for multiple). Honors reduced motion.",
    },
    {
      component: "ToggleGroup",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Three-tier density scale for the group items",
    },
    {
      component: "ToggleGroup",
      name: "color",
      type: "ShinColorProp",
      description: "Intent Channel color token or custom CSS color for the selected item",
    },
    {
      component: "ToggleGroup",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables every toggle item in the group",
    },
    {
      component: "ToggleGroupItem",
      name: "value",
      type: "string",
      required: true,
      description: "Value this item toggles",
    },
  ],
} satisfies DocItem;

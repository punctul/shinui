import type { DocItem } from "../../types";

export const doc = {
  slug: "slider",
  title: "Slider",
  description:
    "Accessible numeric range slider primitive supporting min, max, step, custom density, and real-time progress track styling. Invalid state follows aria-invalid; compose FormField + FormMessage for description/error text.",
  rsc: false,
  npmImport: 'import { Slider } from "@punctul/core/slider";',
  props: [
    {
      component: "Slider",
      name: "value",
      type: "number",
      description: "Controlled slider value",
    },
    {
      component: "Slider",
      name: "defaultValue",
      type: "number",
      defaultValue: "0",
      description: "Initial uncontrolled slider value",
    },
    {
      component: "Slider",
      name: "onValueChange",
      type: "(value: number) => void",
      description: "Callback fired when slider value is dragged or changed via keyboard",
    },
    {
      component: "Slider",
      name: "min",
      type: "number",
      defaultValue: "0",
      description: "Minimum lower bound value",
    },
    {
      component: "Slider",
      name: "max",
      type: "number",
      defaultValue: "100",
      description: "Maximum upper bound value",
    },
    {
      component: "Slider",
      name: "step",
      type: "number",
      defaultValue: "1",
      description: "Granular increment/decrement step step-size",
    },
    {
      component: "Slider",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Track thickness and thumb size scale",
    },
    {
      component: "Slider",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description:
        "Semantic intent token (primary, accent, success, etc.) or custom CSS color for track progress fill and thumb (0 KB inline styles for tokens)",
    },
    {
      component: "Slider",
      name: "label",
      type: "ReactNode",
      description: "Field label text",
    },
    {
      component: "Slider",
      name: "showValue",
      type: "boolean",
      defaultValue: "false",
      description: "Renders live numeric value indicator",
    },
    {
      component: "Slider",
      name: "showValueTooltip",
      type: "boolean",
      defaultValue: "false",
      description: "Shows a floating value badge above the thumb while dragging or focused",
    },
    {
      component: "Slider",
      name: "formatValue",
      type: "(val: number) => string",
      description: "Custom formatter function for displayed value",
    },
  ],
} satisfies DocItem;

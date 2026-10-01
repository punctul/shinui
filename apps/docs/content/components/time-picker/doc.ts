import type { DocItem } from "../../types";

export const doc = {
  slug: "time-picker",
  title: "TimePicker",
  description:
    "Native time input with tokenized styling, density scales, label and validation slots, and step-based seconds support.",
  rsc: true,
  npmImport: 'import { TimePicker } from "@punctul/core/time-picker";',
  props: [
    {
      component: "TimePicker",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual border and background style",
    },
    {
      component: "TimePicker",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Field height and padding scale",
    },
    {
      component: "TimePicker",
      name: "label",
      type: "ReactNode",
      description: "Field label rendered above the native time input",
    },
    {
      component: "TimePicker",
      name: "error",
      type: "ReactNode",
      description: "Displays error styling and renders the validation message",
    },
    {
      component: "TimePicker",
      name: "helperText",
      type: "ReactNode",
      description: "Guidance text below the field",
    },
    {
      component: "TimePicker",
      name: "leftSlot",
      type: "ReactNode",
      description: "Leading icon or adornment",
    },
    {
      component: "TimePicker",
      name: "rightSlot",
      type: "ReactNode",
      description: "Trailing icon or adornment",
    },
    {
      component: "TimePicker",
      name: "step",
      type: "number",
      defaultValue: "60",
      description: "Time precision in seconds; values below 60 display seconds",
    },
    {
      component: "TimePicker",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description:
        "Disables the native time input. Native value, defaultValue, onChange, min, max, name, and required pass through.",
    },
  ],
} satisfies DocItem;

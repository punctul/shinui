import type { DocItem } from "../../types";

export const doc = {
  slug: "input",
  title: "Input",
  description:
    "Native text input with constraint validation, floating labels, helper text, and start/end adornment icons.",
  rsc: true,
  npmImport: 'import { Input } from "@punctul/core/input";',
  props: [
    {
      component: "Input",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual border and background style",
    },
    {
      component: "Input",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Field height and padding scale",
    },
    {
      component: "Input",
      name: "label",
      type: "ReactNode",
      description: "Field label text rendered above or floating inside input",
    },
    {
      component: "Input",
      name: "error",
      type: "ReactNode",
      description: "Displays error styling and renders validation error message",
    },
    {
      component: "Input",
      name: "helperText",
      type: "ReactNode",
      description: "Sub-label guidance information",
    },
    {
      component: "Input",
      name: "leftSlot",
      type: "ReactNode",
      description: "Leading icon, prefix string, or currency symbol",
    },
    {
      component: "Input",
      name: "rightSlot",
      type: "ReactNode",
      description: "Trailing icon, clear button, or password visibility toggle",
    },
    {
      component: "Input",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables field and prevents user input",
    },
  ],
} satisfies DocItem;

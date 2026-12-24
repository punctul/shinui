import type { DocItem } from "../../types";

export const doc = {
  slug: "textarea",
  title: "Textarea",
  description:
    "Multi-line text input with constraint validation and zero-JS auto-resize via CSS field-sizing.",
  rsc: true,
  npmImport: 'import { Textarea } from "@punctul/core/textarea";',
  props: [
    {
      component: "Textarea",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual border and background style",
    },
    {
      component: "Textarea",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and font size density",
    },
    {
      component: "Textarea",
      name: "autoResize",
      type: "boolean",
      defaultValue: "false",
      description: "Automatically expands height based on text content lines",
    },
    {
      component: "Textarea",
      name: "showCount",
      type: "boolean",
      defaultValue: "false",
      description:
        "Displays a live character counter while `value` is controlled (requires maxLength); uncontrolled textareas show the max length",
    },
    {
      component: "Textarea",
      name: "label",
      type: "ReactNode",
      description: "Textarea title label",
    },
    {
      component: "Textarea",
      name: "error",
      type: "ReactNode",
      description: "Error flag or message string",
    },
    {
      component: "Textarea",
      name: "helperText",
      type: "ReactNode",
      description: "Explanatory guidance text below textarea",
    },
  ],
} satisfies DocItem;

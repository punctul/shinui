import type { DocItem } from "../../types";

export const doc = {
  slug: "number-field",
  title: "Number Field",
  description:
    "Locale-aware numeric input with Intl formatting, optional stepper controls, and min/max clamping. The stepper hides on coarse pointers; native FormData receives the formatted display string, so parse it via schema or onValueChange.",
  rsc: false,
  npmImport: 'import { NumberField } from "@punctul/core/number-field";',
  props: [
    {
      component: "NumberField",
      name: "value",
      type: "number | null",
      description: "Controlled numeric value; null clears the field",
    },
    {
      component: "NumberField",
      name: "defaultValue",
      type: "number | null",
      defaultValue: "null",
      description: "Initial uncontrolled value",
    },
    {
      component: "NumberField",
      name: "onValueChange",
      type: "(value: number | null) => void",
      description: "Callback invoked with the parsed number, or null when the field is empty",
    },
    {
      component: "NumberField",
      name: "min",
      type: "number",
      description: "Inclusive lower bound; also drives the decrement stepper disabled state",
    },
    {
      component: "NumberField",
      name: "max",
      type: "number",
      description: "Inclusive upper bound; also drives the increment stepper disabled state",
    },
    {
      component: "NumberField",
      name: "step",
      type: "number",
      defaultValue: "1",
      description: "Amount added or subtracted by arrow keys and stepper buttons",
    },
    {
      component: "NumberField",
      name: "locale",
      type: "string",
      description:
        "BCP 47 locale used to parse typed separators and format the displayed value (defaults to the runtime locale)",
    },
    {
      component: "NumberField",
      name: "format",
      type: "Intl.NumberFormatOptions",
      description: "Intl number format options such as currency, percent, or fraction digits",
    },
    {
      component: "NumberField",
      name: "stepper",
      type: "boolean",
      defaultValue: "true",
      description:
        "Renders increment and decrement buttons beside the input (hidden on coarse pointers to preserve the 44px touch target)",
    },
    {
      component: "NumberField",
      name: "clampOnBlur",
      type: "boolean",
      defaultValue: "true",
      description: "Clamps the parsed value to min/max when the field loses focus",
    },
    {
      component: "NumberField",
      name: "incrementLabel",
      type: "string",
      defaultValue: "'Increment'",
      description: "Accessible label for the increment button",
    },
    {
      component: "NumberField",
      name: "decrementLabel",
      type: "string",
      defaultValue: "'Decrement'",
      description: "Accessible label for the decrement button",
    },
    {
      component: "NumberField",
      name: "mixed",
      type: "boolean",
      defaultValue: "false",
      description:
        "Multi-select mixed state: shows the mixed label placeholder, disables stepping, and never emits on focus/blur without an edit",
    },
    {
      component: "NumberField",
      name: "mixedLabel",
      type: "string",
      defaultValue: "'Mixed'",
      description: "Placeholder and screen-reader value text while mixed",
    },
    {
      component: "NumberField",
      name: "label",
      type: "ReactNode",
      description: "Field label rendered above the input",
    },
    {
      component: "NumberField",
      name: "error",
      type: "ReactNode",
      description: "Invalid state and validation message",
    },
    {
      component: "NumberField",
      name: "description",
      type: "ReactNode",
      description: "Canonical guidance rendered below the input when there is no error",
    },
    {
      component: "NumberField",
      name: "helperText",
      type: "ReactNode",
      description: "Deprecated alias for `description`; `description` takes precedence",
    },
    {
      component: "NumberField",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Field height and padding scale",
    },
    {
      component: "NumberField",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual border and background style",
    },
  ],
} satisfies DocItem;

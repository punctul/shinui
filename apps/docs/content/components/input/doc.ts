import type { DocItem } from "../../types";

export const doc = {
  slug: "input",
  title: "Input",
  description:
    "Native text input with constraint validation, a top label, helper text, and start/end adornment icons, with an optional InputInteractive client entry for clear and password reveal.",
  rsc: true,
  npmImport:
    'import { Input } from "@punctul/core/input";\nimport { InputInteractive } from "@punctul/core/input/interactive";',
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
      description: "Field label text rendered above the input",
    },
    {
      component: "Input",
      name: "error",
      type: "ReactNode",
      description: "Displays error styling and renders validation error message",
    },
    {
      component: "Input",
      name: "description",
      type: "ReactNode",
      description: "Canonical helper text shown below the input when there is no error",
    },
    {
      component: "Input",
      name: "helperText",
      type: "ReactNode",
      description: "Deprecated alias for `description`; `description` takes precedence",
    },
    {
      component: "Input",
      name: "startSlot",
      type: "ReactNode",
      description:
        "Logical inline-start icon, prefix string, or currency symbol; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "Input",
      name: "endSlot",
      type: "ReactNode",
      description:
        "Logical inline-end icon or action; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "Input",
      name: "leftSlot",
      type: "ReactNode",
      description:
        "Deprecated alias for `startSlot` (leading icon, prefix, or currency symbol); `startSlot` takes precedence",
    },
    {
      component: "Input",
      name: "rightSlot",
      type: "ReactNode",
      description:
        "Deprecated alias for `endSlot` (trailing icon or action); `endSlot` takes precedence",
    },
    {
      component: "Input",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables field and prevents user input",
    },
    {
      component: "InputInteractive",
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "Shows a clear button when the field has a value and is editable",
    },
    {
      component: "InputInteractive",
      name: "clearLabel",
      type: "string",
      defaultValue: "'Clear input'",
      description: "Accessible label for the clear button",
    },
    {
      component: "InputInteractive",
      name: "onClear",
      type: "() => void",
      description:
        "Called when the clear button is activated. In uncontrolled mode the value resets to an empty string; in controlled mode update `value` here (InputInteractive never fakes a controlled value change)",
    },
    {
      component: "InputInteractive",
      name: "revealPassword",
      type: "boolean",
      defaultValue: "false",
      description: 'Shows a password visibility toggle when `type="password"`',
    },
    {
      component: "InputInteractive",
      name: "showPasswordLabel",
      type: "string",
      defaultValue: "'Show password'",
      description: "Accessible label for the reveal toggle while the password is hidden",
    },
    {
      component: "InputInteractive",
      name: "hidePasswordLabel",
      type: "string",
      defaultValue: "'Hide password'",
      description: "Accessible label for the reveal toggle while the password is visible",
    },
  ],
} satisfies DocItem;

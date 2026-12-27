import type { DocItem } from "../../types";

export const doc = {
  slug: "select",
  title: "Select & NativeSelect",
  description:
    "Accessible floating select powered by @floating-ui/dom with roving keyboard focus; NativeSelect provides a native HTML <select> option. Both support built-in label, description, error, and async/empty states.",
  rsc: true,
  npmImport:
    'import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@punctul/core/select";\nimport { NativeSelect } from "@punctul/core/select/native";',
  props: [
    {
      component: "Select",
      name: "value",
      type: "string",
      description: "Controlled selected value",
    },
    {
      component: "Select",
      name: "defaultValue",
      type: "string",
      description: "Initial uncontrolled selected value",
    },
    {
      component: "Select",
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Callback fired when a value is selected",
    },
    {
      component: "Select",
      name: "open",
      type: "boolean",
      description: "Controlled dropdown open state",
    },
    {
      component: "Select",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial uncontrolled open state",
    },
    {
      component: "Select",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Callback fired when menu toggles",
    },
    {
      component: "Select",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and height density scale",
    },
    {
      component: "Select",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual skin of the trigger surface",
    },
    {
      component: "Select",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables interaction with select trigger",
    },
    {
      component: "Select",
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description:
        "Forwards aria-required to the trigger button when used standalone or inside FormControl and shows a required indicator on the label",
    },
    {
      component: "Select",
      name: "label",
      type: "ReactNode",
      description: "Visible field label rendered above the trigger and wired via aria-labelledby",
    },
    {
      component: "Select",
      name: "description",
      type: "ReactNode",
      description: "Canonical helper text shown below the trigger when there is no error",
    },
    {
      component: "Select",
      name: "error",
      type: "ReactNode",
      description:
        "Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid",
    },
    {
      component: "Select",
      name: "helperText",
      type: "ReactNode",
      description: "Deprecated alias for `description`; `description` takes precedence",
    },
    {
      component: "Select",
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "Shows an accessible clear button next to the trigger when a value is selected",
    },
    {
      component: "Select",
      name: "clearLabel",
      type: "string",
      defaultValue: "'Clear selection'",
      description: "Accessible label for the clear button",
    },
    {
      component: "Select",
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description:
        "Replaces dropdown items with a loading status row (role='status') and marks the trigger aria-busy",
    },
    {
      component: "Select",
      name: "loadingContent",
      type: "ReactNode",
      defaultValue: "'Loading…'",
      description: "Content rendered in the loading state",
    },
    {
      component: "Select",
      name: "errorContent",
      type: "ReactNode",
      description:
        "Content rendered in the dropdown as an error status (role='alert') instead of items when not loading",
    },
    {
      component: "Select",
      name: "emptyContent",
      type: "ReactNode",
      description:
        "Content rendered as an empty status row when the dropdown has no children/items and is not loading or in error",
    },
    {
      component: "Select",
      name: "name",
      type: "string",
      description: "Form field name; renders a hidden input so the value participates in FormData",
    },
    {
      component: "Select",
      name: "placement",
      type: "Placement",
      defaultValue: "'bottom-start'",
      description: "Floating position alignment",
    },
    {
      component: "Select",
      name: "strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description: "Floating UI positioning strategy for the dropdown panel",
    },
    {
      component: "Select",
      name: "getOptionLabel",
      type: "(value: string) => string | undefined",
      description:
        "Resolves a value to its display label before any SelectItem has mounted (pre-selected values, wrapper-rendered options); takes precedence over registered labels",
    },
    {
      component: "SelectTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default trigger element — an empty rendered element receives SelectValue + chevron (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged",
    },
    {
      component: "SelectTrigger",
      name: "children",
      type: "ReactNode",
      description: "Custom label used in place of SelectValue; the chevron is still appended",
    },
    {
      component: "SelectValue",
      name: "placeholder",
      type: "string",
      defaultValue: "'Select an option...'",
      description: "Text shown when no option is selected",
    },
    {
      component: "SelectContent",
      name: "sideOffset",
      type: "number",
      defaultValue: "4",
      description: "Pixel offset distance from trigger",
    },
    {
      component: "SelectItem",
      name: "value",
      type: "string",
      required: true,
      description: "Value represented by this option",
    },
    {
      component: "SelectItem",
      name: "label",
      type: "string",
      description:
        "Display label for the trigger; required when children are not plain text (icons, rich JSX)",
    },
    {
      component: "SelectItem",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables option from keyboard and mouse selection",
    },
    {
      component: "SelectItem",
      name: "startSlot",
      type: "ReactNode",
      description:
        "Logical inline-start icon or avatar; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "SelectItem",
      name: "endSlot",
      type: "ReactNode",
      description:
        "Logical inline-end icon or meta content slot; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "SelectItem",
      name: "leftSlot",
      type: "ReactNode",
      description: "Deprecated alias for `startSlot`; `startSlot` takes precedence",
    },
    {
      component: "SelectItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Deprecated alias for `endSlot`; `endSlot` takes precedence",
    },
    {
      component: "SelectGroup",
      name: "children",
      type: "ReactNode",
      description: "Options grouped under role='group'",
    },
    {
      component: "SelectLabel",
      name: "children",
      type: "ReactNode",
      description: "Group heading label",
    },
    {
      component: "NativeSelect",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual skin of the native <select> surface",
    },
    {
      component: "NativeSelect",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Height and padding density",
    },
    {
      component: "NativeSelect",
      name: "label",
      type: "ReactNode",
      description: "Accessible top label",
    },
    {
      component: "NativeSelect",
      name: "description",
      type: "ReactNode",
      description:
        "Canonical helper text shown below the select when there is no error; rendered with aria-describedby",
    },
    {
      component: "NativeSelect",
      name: "error",
      type: "ReactNode",
      description:
        "Validation error rendered with role='alert'; takes precedence over description and sets aria-invalid",
    },
    {
      component: "NativeSelect",
      name: "helperText",
      type: "ReactNode",
      description: "Deprecated alias for `description`; `description` takes precedence",
    },
    {
      component: "NativeSelect",
      name: "placeholder",
      type: "string",
      description: "Renders a disabled hidden placeholder <option> when no value is selected",
    },
    {
      component: "NativeSelect",
      name: "hideChevron",
      type: "boolean",
      defaultValue: "false",
      description: "Hides the custom SVG chevron",
    },
    {
      component: "SelectSeparator",
      name: "…native props",
      type: "ComponentProps<'hr'>",
      description: "Non-interactive divider between groups/items",
    },
  ],
} satisfies DocItem;

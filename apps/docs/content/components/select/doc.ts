import type { DocItem } from "../../types";

export const doc = {
  slug: "select",
  title: "Select & NativeSelect",
  description:
    "Accessible floating select dropdown powered by @floating-ui/dom, roving keyboard focus, and 0 KB client JS native HTML <select> option.",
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
        "Forwards aria-required to the trigger button when used standalone or inside FormControl",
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
        "Replaces the default trigger element — default content (SelectValue + chevron) or children are forwarded into it",
    },
    {
      component: "SelectTrigger",
      name: "children",
      type: "ReactNode",
      description:
        "Overrides the default trigger content (SelectValue + chevron) forwarded into the rendered element",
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
      name: "leftSlot",
      type: "ReactNode",
      description: "Leading icon or avatar",
    },
    {
      component: "SelectItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Trailing icon or meta content slot",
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
      description: "Zero JS lightweight native <select> wrapper",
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
      name: "error",
      type: "ReactNode",
      description: "Validation error status",
    },
    {
      component: "NativeSelect",
      name: "helperText",
      type: "ReactNode",
      description: "Guidance sub-text",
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

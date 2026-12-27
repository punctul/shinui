import type { DocItem } from "../../types";

export const doc = {
  slug: "radio-group",
  title: "RadioGroup",
  description:
    "A native radio group for mutually exclusive choices, with soft and outline segmented variants for compact single selection. The group variant selects a segmented skin (not ShinFieldVariant). Built-in `label`, `description`, and `error` props wire `aria-labelledby`, `aria-describedby`, and `aria-invalid` on the radiogroup.",
  rsc: false,
  npmImport: 'import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";',
  props: [
    {
      component: "RadioGroup",
      name: "value",
      type: "string",
      description: "Controlled selected value of the group",
    },
    {
      component: "RadioGroup",
      name: "defaultValue",
      type: "string",
      description: "Initial uncontrolled selected value",
    },
    {
      component: "RadioGroup",
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Callback fired when selected radio item changes",
    },
    {
      component: "RadioGroup",
      name: "name",
      type: "string",
      description: "Native form field name attribute for radio inputs",
    },
    {
      component: "RadioGroup",
      name: "orientation",
      type: "'horizontal' | 'vertical'",
      defaultValue: "'vertical'",
      description: "Layout alignment and arrow navigation axis",
    },
    {
      component: "RadioGroup",
      name: "variant",
      type: "'default' | 'soft' | 'outline'",
      defaultValue: "'default'",
      description:
        "Visual presentation; soft and outline default to horizontal and preserve native radio semantics. Soft uses a sliding active indicator; outline uses a filled active segment",
    },
    {
      component: "RadioGroup",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Item spacing and scale",
    },
    {
      component: "RadioGroup",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables all radio items in group",
    },
    {
      component: "RadioGroup",
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description:
        "Marks the radio options required for HTML5 constraint validation and appends an asterisk to the group label",
    },
    {
      component: "RadioGroup",
      name: "label",
      type: "ReactNode",
      description: "Group label rendered above the radios and wired via `aria-labelledby`",
    },
    {
      component: "RadioGroup",
      name: "description",
      type: "ReactNode",
      description: "Canonical helper text rendered below the group when there is no error",
    },
    {
      component: "RadioGroup",
      name: "error",
      type: "ReactNode",
      description:
        "Validation message rendered below the group with `role='alert'`; sets `aria-invalid` and invalid styling",
    },
    {
      component: "RadioGroup",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description:
        "Semantic intent token (primary, accent, success, etc.) or a custom CSS color cascaded to all options.",
    },
    {
      component: "RadioGroupItem",
      name: "value",
      type: "string",
      required: true,
      description: "Unique value for this radio option",
    },
    {
      component: "RadioGroupItem",
      name: "label",
      type: "ReactNode",
      description: "Label text for this option",
    },
    {
      component: "RadioGroupItem",
      name: "description",
      type: "ReactNode",
      description: "Sub-description for this option",
    },
    {
      component: "RadioGroupItem",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables this individual radio option",
    },
    {
      component: "RadioGroupItem",
      name: "color",
      type: "ShinColorProp",
      description: "Optional override color for this individual radio option",
    },
  ],
} satisfies DocItem;

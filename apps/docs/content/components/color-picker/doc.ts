import type { DocItem } from "../../types";

export const doc = {
  slug: "color-picker",
  title: "ColorPicker",
  description:
    "Controlled or uncontrolled color selection with native radio swatches and an optional native color input for custom values. Supports `description` and `error` props wired to the fieldset; it has no required prop — validate colors through a Form schema when needed.",
  rsc: false,
  npmImport: 'import { ColorPicker } from "@punctul/core/color-picker";',
  props: [
    {
      component: "ColorPicker",
      name: "label",
      type: "ReactNode",
      description: "Fieldset legend labelling the swatch group",
    },
    {
      component: "ColorPicker",
      name: "description",
      type: "ReactNode",
      description: "Canonical helper text rendered below the label when there is no error",
    },
    {
      component: "ColorPicker",
      name: "error",
      type: "ReactNode",
      description:
        "Validation message rendered below the picker with `role='alert'`; sets `aria-invalid` and invalid styling",
    },
    {
      component: "ColorPicker",
      name: "value",
      type: "string",
      description:
        "Controlled CSS color value (#rgb/#rgba/#rrggbb/#rrggbbaa or rgb()/rgba()); alpha mode emits canonical #rrggbbaa",
    },
    {
      component: "ColorPicker",
      name: "defaultValue",
      type: "string",
      description: "Initial color when uncontrolled",
    },
    {
      component: "ColorPicker",
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Fires with the next color when a preset or the custom well changes",
    },
    {
      component: "ColorPicker",
      name: "swatches",
      type: "readonly ColorSwatch[]",
      description: "Preset options rendered as native radios: { value, label }",
    },
    {
      component: "ColorPicker",
      name: "allowCustom",
      type: "boolean",
      defaultValue: "false",
      description: "Adds a native color input for custom colors",
    },
    {
      component: "ColorPicker",
      name: "customLabel",
      type: "string",
      defaultValue: "'Custom color'",
      description: "Accessible label and tooltip for the custom color input",
    },
    {
      component: "ColorPicker",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables the swatches and custom input",
    },
    {
      component: "ColorPicker",
      name: "name",
      type: "string",
      description: "Form field name for the submitted color (hidden input)",
    },
    {
      component: "ColorPicker",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Swatch size scale",
    },
    {
      component: "ColorPicker",
      name: "color",
      type: "ShinColorProp",
      description: "Intent color for the selected ring",
    },
    {
      component: "ColorPicker",
      name: "alpha",
      type: "boolean",
      defaultValue: "false",
      description:
        "Opt-in RGBA mode: shows the hex input and alpha slider and normalizes emitted values to lowercase #rrggbbaa",
    },
    {
      component: "ColorPicker",
      name: "hexInput",
      type: "boolean",
      defaultValue: "false",
      description:
        "Shows an editable hex input accepting #rgb/#rgba/#rrggbb/#rrggbbaa (emits #rrggbb unless alpha is also enabled)",
    },
    {
      component: "ColorPicker",
      name: "alphaLabel / hexLabel",
      type: "string",
      defaultValue: "'Alpha' / 'Hex color'",
      description: "Accessible labels for the alpha slider and hex input",
    },
  ],
} satisfies DocItem;

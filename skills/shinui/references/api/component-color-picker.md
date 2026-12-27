<!-- AUTO-GENERATED from apps/docs/content/components/color-picker/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# ColorPicker

> Client component · [Live documentation](/docs/components/color-picker)

Controlled or uncontrolled color selection with native radio swatches and an optional native color input for custom values. Supports `description` and `error` props wired to the fieldset; it has no required prop — validate colors through a Form schema when needed.

## Installation

Eject the source into your project:

```bash
npx shinui add color-picker
```

Or import the published package:

```tsx
import { ColorPicker } from "@punctul/core/color-picker";
```

## Props

### ColorPicker

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| label | ReactNode | — | Fieldset legend labelling the swatch group |
| description | ReactNode | — | Canonical helper text rendered below the label when there is no error |
| error | ReactNode | — | Validation message rendered below the picker with `role='alert'`; sets `aria-invalid` and invalid styling |
| value | string | — | Controlled CSS color value (#rgb/#rgba/#rrggbb/#rrggbbaa or rgb()/rgba()); alpha mode emits canonical #rrggbbaa |
| defaultValue | string | — | Initial color when uncontrolled |
| onValueChange | (value: string) => void | — | Fires with the next color when a preset or the custom well changes |
| swatches | readonly ColorSwatch[] | — | Preset options rendered as native radios: { value, label } |
| allowCustom | boolean | false | Adds a native color input for custom colors |
| customLabel | string | 'Custom color' | Accessible label and tooltip for the custom color input |
| disabled | boolean | false | Disables the swatches and custom input |
| name | string | — | Form field name for the submitted color (hidden input) |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Swatch size scale |
| color | ShinColorProp | — | Intent color for the selected ring |
| alpha | boolean | false | Opt-in RGBA mode: shows the hex input and alpha slider and normalizes emitted values to lowercase #rrggbbaa |
| hexInput | boolean | false | Shows an editable hex input accepting #rgb/#rgba/#rrggbb/#rrggbbaa (emits #rrggbb unless alpha is also enabled) |
| alphaLabel / hexLabel | string | 'Alpha' / 'Hex color' | Accessible labels for the alpha slider and hex input |

## Source

/docs/components/color-picker

<!-- AUTO-GENERATED from apps/docs/content/components/number-field/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Number Field

> Client component · [Live documentation](/docs/components/number-field)

Locale-aware numeric input with Intl formatting, optional stepper controls, and min/max clamping. The stepper hides on coarse pointers; native FormData receives the formatted display string, so parse it via schema or onValueChange.

## Installation

Eject the source into your project:

```bash
npx shinui add number-field
```

Or import the published package:

```tsx
import { NumberField } from "@punctul/core/number-field";
```

## Props

### NumberField

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | number \| null | — | Controlled numeric value; null clears the field |
| defaultValue | number \| null | null | Initial uncontrolled value |
| onValueChange | (value: number \| null) => void | — | Callback invoked with the parsed number, or null when the field is empty |
| min | number | — | Inclusive lower bound; also drives the decrement stepper disabled state |
| max | number | — | Inclusive upper bound; also drives the increment stepper disabled state |
| step | number | 1 | Amount added or subtracted by arrow keys and stepper buttons |
| locale | string | — | BCP 47 locale used to parse typed separators and format the displayed value (defaults to the runtime locale) |
| format | Intl.NumberFormatOptions | — | Intl number format options such as currency, percent, or fraction digits |
| stepper | boolean | true | Renders increment and decrement buttons beside the input (hidden on coarse pointers to preserve the 44px touch target) |
| clampOnBlur | boolean | true | Clamps the parsed value to min/max when the field loses focus |
| incrementLabel | string | 'Increment' | Accessible label for the increment button |
| decrementLabel | string | 'Decrement' | Accessible label for the decrement button |
| mixed | boolean | false | Multi-select mixed state: shows the mixed label placeholder, disables stepping, and never emits on focus/blur without an edit |
| mixedLabel | string | 'Mixed' | Placeholder and screen-reader value text while mixed |
| label | ReactNode | — | Field label rendered above the input |
| error | ReactNode | — | Invalid state and validation message |
| description | ReactNode | — | Canonical guidance rendered below the input when there is no error |
| helperText | ReactNode | — | Deprecated alias for `description`; `description` takes precedence |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Field height and padding scale |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual border and background style |

## Source

/docs/components/number-field

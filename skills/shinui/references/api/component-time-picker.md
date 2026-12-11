<!-- AUTO-GENERATED from apps/docs/content/components/time-picker/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# TimePicker

> React Server Component (RSC) · [Live documentation](/docs/components/time-picker)

Native time input with tokenized styling, density scales, label and validation slots, and step-based seconds support.

## Installation

Eject the source into your project:

```bash
npx shinui add time-picker
```

Or import the published package:

```tsx
import { TimePicker } from "@punctul/core/time-picker";
```

## Props

### TimePicker

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual border and background style |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Field height and padding scale |
| label | ReactNode | — | Field label rendered above the native time input |
| error | ReactNode | — | Displays error styling and renders the validation message |
| helperText | ReactNode | — | Guidance text below the field |
| leftSlot | ReactNode | — | Leading icon or adornment |
| rightSlot | ReactNode | — | Trailing icon or adornment |
| step | number | 60 | Time precision in seconds; values below 60 display seconds |
| disabled | boolean | false | Disables the native time input. Native value, defaultValue, onChange, min, max, name, and required pass through. |

## Source

/docs/components/time-picker

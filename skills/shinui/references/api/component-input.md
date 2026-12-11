<!-- AUTO-GENERATED from apps/docs/content/components/input/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Input

> React Server Component (RSC) · [Live documentation](/docs/components/input)

Native text input with constraint validation, floating labels, helper text, and start/end adornment icons.

## Installation

Eject the source into your project:

```bash
npx shinui add input
```

Or import the published package:

```tsx
import { Input } from "@punctul/core/input";
```

## Props

### Input

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual border and background style |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Field height and padding scale |
| label | ReactNode | — | Field label text rendered above or floating inside input |
| error | ReactNode | — | Displays error styling and renders validation error message |
| helperText | ReactNode | — | Sub-label guidance information |
| leftSlot | ReactNode | — | Leading icon, prefix string, or currency symbol |
| rightSlot | ReactNode | — | Trailing icon, clear button, or password visibility toggle |
| disabled | boolean | false | Disables field and prevents user input |

## Source

/docs/components/input

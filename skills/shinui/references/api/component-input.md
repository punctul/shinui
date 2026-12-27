<!-- AUTO-GENERATED from apps/docs/content/components/input/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Input

> React Server Component (RSC) · [Live documentation](/docs/components/input)

Native text input with constraint validation, a top label, helper text, and start/end adornment icons, with an optional InputInteractive client entry for clear and password reveal.

## Installation

Eject the source into your project:

```bash
npx shinui add input
```

Or import the published package:

```tsx
import { Input } from "@punctul/core/input";
import { InputInteractive } from "@punctul/core/input/interactive";
```

## Props

### Input

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual border and background style |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Field height and padding scale |
| label | ReactNode | — | Field label text rendered above the input |
| error | ReactNode | — | Displays error styling and renders validation error message |
| description | ReactNode | — | Canonical helper text shown below the input when there is no error |
| helperText | ReactNode | — | Deprecated alias for `description`; `description` takes precedence |
| startSlot | ReactNode | — | Logical inline-start icon, prefix string, or currency symbol; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end icon or action; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot` (leading icon, prefix, or currency symbol); `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot` (trailing icon or action); `endSlot` takes precedence |
| disabled | boolean | false | Disables field and prevents user input |

### InputInteractive

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| clearable | boolean | false | Shows a clear button when the field has a value and is editable |
| clearLabel | string | 'Clear input' | Accessible label for the clear button |
| onClear | () => void | — | Called when the clear button is activated. In uncontrolled mode the value resets to an empty string; in controlled mode update `value` here (InputInteractive never fakes a controlled value change) |
| revealPassword | boolean | false | Shows a password visibility toggle when `type="password"` |
| showPasswordLabel | string | 'Show password' | Accessible label for the reveal toggle while the password is hidden |
| hidePasswordLabel | string | 'Hide password' | Accessible label for the reveal toggle while the password is visible |

## Source

/docs/components/input

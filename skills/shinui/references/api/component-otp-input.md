<!-- AUTO-GENERATED from apps/docs/content/components/otp-input/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# OTP Input

> Client component · [Live documentation](/docs/components/otp-input)

One-time-code input with a single accessible native field, visual digit slots, and optional masking.

## Installation

Eject the source into your project:

```bash
npx shinui add otp-input
```

Or import the published package:

```tsx
import { OtpInput } from "@punctul/core/otp-input";
```

## Props

### OtpInput

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | string | — | Controlled digit-only code |
| defaultValue | string | "" | Initial uncontrolled code |
| onValueChange | (value: string) => void | — | Callback invoked with the sanitized digits after every change |
| onComplete | (value: string) => void | — | Callback invoked when the code reaches the configured length |
| length | number | 6 | Number of digits and visual slots |
| mask | boolean | false | Replaces filled slot digits with bullets |
| label | ReactNode | — | Field label associated with the native input |
| error | ReactNode | — | Invalid state and validation message |
| description | ReactNode | — | Canonical guidance rendered below the slots when there is no error |
| helperText | ReactNode | — | Deprecated alias for `description`; `description` takes precedence |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Slot height, gap, and font size scale |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the OTP control surface |

## Source

/docs/components/otp-input

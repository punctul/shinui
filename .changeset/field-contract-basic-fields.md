---
"@punctul/core": minor
---

Unify the standalone field contract across Input, Textarea, NumberField, OtpInput, Switch, RadioGroup, ColorPicker, Slider, and RangeSlider: every field accepts `description`, `error` (plus `label`/group `label` and existing `required` where meaningful) and wires `id`, `aria-describedby`, `aria-invalid`, and `aria-labelledby` to its control(s). `description` is the canonical helper-text prop; existing `helperText` props remain as deprecated aliases with `description ?? helperText` precedence. Errors render with `role="alert"`, take precedence over descriptions, and set invalid styling.

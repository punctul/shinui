---
"@punctul/core": minor
---

Extend the unified field contract to pickers and select components:
- `Select`, `Combobox`, `DatePicker`, `RangeDatePicker`, and `DateTimePicker` accept `label`, `description`, and `error`, wiring `aria-labelledby`, `aria-describedby`, and `aria-invalid` to their control; `error` takes precedence over `description`, renders with `role="alert"`, and marks invalid styling. `Select` and `Combobox` keep `helperText` as a deprecated alias for `description`, and `NativeSelect` gains the `description` alias.
- `Select` and `Combobox` accept `clearable`/`clearLabel` to render a separate accessible clear button next to the trigger, and `loading`/`loadingContent`/`errorContent` async states; `Select` also accepts `emptyContent`.
- `Combobox` multi-select tags now describe the Backspace/Delete removal shortcut through `aria-describedby` while tags are selected.

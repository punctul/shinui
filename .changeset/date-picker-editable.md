---
"@punctul/core": minor
---

Add `editable` typed date entry to single-mode `DatePicker`:
- `editable` (default `false`) replaces the trigger button with a text input (and calendar toggle button) while keeping the calendar popup and clear button.
- `formatInput` formats the input value and `parseInput` parses typed text; defaults use strict local `YYYY-MM-DD` (no UTC shifting, invalid calendar dates rejected).
- `openCalendarLabel` sets the accessible label for the calendar toggle button.
- Typing keeps a draft; Enter or blur commits valid, in-range, enabled dates, invalid text marks the field invalid without calling `onValueChange`, Escape reverts to the committed value, and an empty value clears the selection.

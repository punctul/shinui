---
"@punctul/core": patch
"shinui": patch
---

Fix keyboard and touch problems in option lists and text fields.

- Select and Combobox show a focus ring on the active option, including when it is also selected.
- Combobox and Command show the active option in Windows High Contrast (forced colors).
- Combobox opens on the selected option instead of the first one, and ArrowUp on a closed trigger
  opens on the last option.
- `ComboboxEmpty` is announced to screen readers, and the list no longer has the `listbox` role while
  it is empty.
- Text inputs are at least 16px on touch devices, so iOS Safari no longer zooms in on focus.

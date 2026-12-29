---
"@punctul/core": patch
---

`NumberField` no longer changes the value on focus and blur (compact notation, long decimals,
symbols containing dots). While focused it shows the plain number.

`DataTable` now redraws `cell` and `header` content when a value they capture changes.

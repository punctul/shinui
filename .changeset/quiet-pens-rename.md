---
"@punctul/core": minor
"@punctul/tokens": patch
"shinui": minor
---

**Breaking:** slot class names are now logical. `shin-*-slot-left` / `shin-*-slot-right` are renamed
to `shin-*-slot-start` / `shin-*-slot-end` on Alert, Badge, Button, Input, menu items
(DropdownMenu, ContextMenu, Menubar), SelectItem, Tabs, and VirtualListItem. Update any CSS or test
selector that targets the old names. The matching prop
aliases are removed in the same release.

Viewport breakpoints in Table, DescriptionList, and Typography now follow the shared
`39.999rem` / `47.999rem` max-width steps.

The default density values are declared once in `tokens.css`, as `:root, [data-density="default"]`.
Token values are unchanged.

**Upgrading ejected (CLI) projects:** menu components share `lib/shinui/menu-core.tsx`. Overwriting one of
`dropdown-menu`, `context-menu`, or `menubar` renames the classes that file renders, so re-add every
menu component you ejected with `--overwrite` to keep their stylesheets in step.

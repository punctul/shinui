---
"@punctul/core": minor
---

Portalled overlays now inherit density from wrapper scopes. When `density` is omitted, `Popover`, `DropdownMenu`, `Menubar` menus, `Select`, `Combobox`, `ContextMenu`, `Tooltip`, `HoverCard`, and `DatePicker`/`RangeDatePicker`/`DateTimePicker` popups resolve the nearest `[data-density]` ancestor of their trigger/reference element at open time and emit that tier on the portalled surface; an explicit `density` prop still wins and surfaces outside a density wrapper keep the `:root` default. Native `<dialog>` modals (`Modal`, `AlertDialog`, `CommandDialog`) already inherit through the DOM because they render in place; the opt-in `Toaster portal` surface has no trigger anchor or `density` prop and continues to use `:root` defaults.

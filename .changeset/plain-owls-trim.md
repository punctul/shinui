---
"@punctul/core": minor
"shinui": minor
---

**Breaking:** the deprecated prop aliases are removed. Rename them; behavior is otherwise unchanged.

| Removed | Use instead | Components |
| :--- | :--- | :--- |
| `leftSlot` | `startSlot` | Alert, Badge, Button, ButtonInteractive, Input, InputInteractive, SelectItem, TabsTrigger, VirtualListItem, and every DropdownMenu, ContextMenu, and Menubar item |
| `rightSlot` | `endSlot` | Same as above |
| `helperText` | `description` | Combobox, Input, InputInteractive, NativeSelect, NumberField, OtpInput, Select, Textarea |

**Breaking:** event handlers you pass to Select, Combobox, DropdownMenu, ContextMenu, Menubar,
Popover, and Modal triggers, items, and panels now run **before** the built-in behavior, and calling
`event.preventDefault()` in them cancels it. Some of these handlers previously ran afterwards and
could not cancel anything. If a handler calls `preventDefault()` for another reason, the menu,
popup, or selection it sits on no longer reacts to that event.

Select and Combobox popups now share one look: elevation 3, 18rem maximum height, a 4px offset, and
medium weight for the selected option.

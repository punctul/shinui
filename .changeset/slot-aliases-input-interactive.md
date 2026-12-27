---
"@punctul/core": minor
"shinui": patch
---

Add logical inline slot aliases and an opt-in interactive input client entry:

- `startSlot` and `endSlot` are now accepted alongside the deprecated `leftSlot`/`rightSlot` aliases on `Button`, `ButtonInteractive`, `Input`, `VirtualListItem`, `Badge`, `Alert`, `SelectItem`, `TabsTrigger`, and the shared menu items used by `DropdownMenu`, `ContextMenu`, and `Menubar`. Logical props take precedence when both are provided; slot markup and CSS classes are unchanged.
- Add `@punctul/core/input/interactive` exporting `InputInteractive`: a client wrapper over the server-safe `Input` with optional `clearable`/`clearLabel`/`onClear` and `revealPassword`/`showPasswordLabel`/`hidePasswordLabel` support. Uncontrolled values clear internally and restore `defaultValue` on native form reset; controlled clearing delegates to `onClear` without faking a change. The base `@punctul/core/input` entry remains a pure Server Component.
- Rebuild the CLI registry so ejected components include the new input interactive entry and alias changes.

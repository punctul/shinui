<!-- AUTO-GENERATED from apps/docs/content/components/context-menu/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# ContextMenu

> Client component · [Live documentation](/docs/components/context-menu)

Right-click or Menu-key / Shift+F10 context menu anchored to the pointer or trigger via a floating-ui virtual element. Shares roving focus and item behavior with DropdownMenu and Menubar.

## Installation

Eject the source into your project:

```bash
npx shinui add context-menu
```

Or import the published package:

```tsx
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@punctul/core/context-menu";
```

## Props

### ContextMenu

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open / defaultOpen / onOpenChange | boolean / boolean / (open: boolean) => void | — | Controlled and uncontrolled open state |

### ContextMenuTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default wrapper — custom elements own their styling; context-menu (right-click), keyboard handlers, data-state, tabIndex and your className are merged |

### ContextMenuContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| - | ComponentProps<'div'> | — | Positioned at the pointer (or focused element) with flip/shift collision handling |

### ContextMenuItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| onSelect / disabled / leftSlot / rightSlot | () => void / boolean / ReactNode / ReactNode | — | Menu entry with slot layout and close-on-select |
| closeOnSelect | boolean | true | Close the menu after selection (set false to keep it open) |

### ContextMenuLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Non-interactive group label exposed with role="presentation" |

## Source

/docs/components/context-menu

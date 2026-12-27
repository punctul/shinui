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
| density | "compact" \| "default" \| "ultra" | — | Density scope for portaled menu items and labels |

### ContextMenuTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default wrapper — custom elements own their styling; context-menu (right-click), keyboard handlers, data-state, tabIndex and your className are merged |

### ContextMenuContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'div'> | — | Positioned at the pointer (or focused element) with flip/shift collision handling |

### ContextMenuItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| onSelect / disabled | () => void / boolean | — | Menu entry with slot layout and close-on-select |
| startSlot | ReactNode | — | Logical inline-start slot; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end slot; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |
| closeOnSelect | boolean | true | Close the menu after selection (set false to keep it open) |

### ContextMenuLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Non-interactive group label exposed with role="presentation" |

### ContextMenuCheckboxItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| checked / defaultChecked / onCheckedChange | boolean \| 'indeterminate' / boolean / (checked: boolean) => void | — | Checkable menuitemcheckbox entry with indeterminate support; stays open on select by default |

### ContextMenuRadioGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value / defaultValue / onValueChange | string / string / (value: string) => void | — | Groups ContextMenuRadioItem entries for mutually exclusive selection |

### ContextMenuRadioItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Choice value rendered as role=menuitemradio inside ContextMenuRadioGroup |

## Source

/docs/components/context-menu

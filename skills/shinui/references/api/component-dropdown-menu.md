<!-- AUTO-GENERATED from apps/docs/content/components/dropdown-menu/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Dropdown Menu

> Client component · [Live documentation](/docs/components/dropdown-menu)

Accessible contextual dropdown menu combining floating placement with keyboard roving focus navigation.

## Installation

Eject the source into your project:

```bash
npx shinui add dropdown-menu
```

Or import the published package:

```tsx
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@punctul/core/dropdown-menu";
```

## Props

### DropdownMenu

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open | boolean | — | Controlled open state of the dropdown menu |
| defaultOpen | boolean | false | Initial uncontrolled open state |
| onOpenChange | (open: boolean) => void | — | Callback fired when dropdown menu toggles |
| placement | Placement | 'bottom-start' | Floating placement alignment relative to trigger |

### DropdownMenuTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <Button variant="outline"> trigger — accepts an element or a function receiving the merged menu trigger props. Custom elements own their styling |
| children | ReactNode | — | Content forwarded into the rendered trigger element |

### DropdownMenuContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| offsetValue | number | 8 | Pixel offset distance between trigger button and menu panel |

### DropdownMenuItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| onSelect | () => void | — | Callback invoked when menu item is clicked or selected with Enter/Space |
| disabled | boolean | false | Disables item interaction and bypasses roving keyboard focus |
| leftSlot | ReactNode | — | Leading icon or shortcut decorator |
| rightSlot | ReactNode | — | Trailing accelerator text (e.g. ⌘K) or badge |
| closeOnSelect | boolean | true | Whether selecting the item closes the owning menu; set false to keep it open |

### DropdownMenuSeparator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| className | string | — | CSS class override appended to the rendered <hr> divider |

### DropdownMenuLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Non-interactive section heading label |

## Source

/docs/components/dropdown-menu

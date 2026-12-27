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
| density | "compact" \| "default" \| "ultra" | — | Density scope for portaled menu items and labels |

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
| startSlot | ReactNode | — | Logical inline-start icon or shortcut decorator; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end accelerator text (e.g. ⌘K) or badge; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |
| closeOnSelect | boolean | true | Whether selecting the item closes the owning menu; set false to keep it open |

### DropdownMenuSeparator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'hr'> | — | Native divider attributes forwarded to the rendered <hr> element |

### DropdownMenuLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Non-interactive section heading label |

### DropdownMenuCheckboxItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| checked / defaultChecked / onCheckedChange | boolean \| 'indeterminate' / boolean / (checked: boolean) => void | — | Checkable menuitemcheckbox entry with indeterminate support; stays open on select by default |

### DropdownMenuRadioGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value / defaultValue / onValueChange | string / string / (value: string) => void | — | Groups DropdownMenuRadioItem entries for mutually exclusive selection |

### DropdownMenuRadioItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Choice value rendered as role=menuitemradio inside DropdownMenuRadioGroup |

## Source

/docs/components/dropdown-menu

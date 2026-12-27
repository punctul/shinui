<!-- AUTO-GENERATED from apps/docs/content/components/menubar/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Menubar

> Client component · [Live documentation](/docs/components/menubar)

Horizontal role="menubar" with roving focus between triggers, ArrowDown to open, and ArrowLeft/Right to switch between open menus — WAI-ARIA APG menubar behavior.

## Installation

Eject the source into your project:

```bash
npx shinui add menubar
```

Or import the published package:

```tsx
import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@punctul/core/menubar";
```

## Props

### Menubar

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'surface' \| 'outline' \| 'ghost' \| 'glass' | 'surface' | Bar surface treatment; ghost removes outer padding and chrome for embedding in a toolbar |
| density | "compact" \| "default" \| "ultra" | — | Density scope for the bar and its portaled menus |

### MenubarMenu

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| placement | Placement | "bottom-start" | Preferred placement for the anchored menu |
| open / defaultOpen / onOpenChange | boolean / boolean / (open: boolean) => void | — | Controlled and uncontrolled menu state per item |

### MenubarTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <Button variant="ghost"> trigger; custom elements own their styling |

### MenubarItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| onSelect / disabled | () => void / boolean | — | Menu entry with slot layout and close-on-select |
| startSlot | ReactNode | — | Logical inline-start slot; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end slot; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |
| closeOnSelect | boolean | true | Close the menu after selection (set false to keep it open) |

### MenubarLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Non-interactive menu label for grouping items |

## Source

/docs/components/menubar

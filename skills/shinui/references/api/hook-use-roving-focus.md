<!-- AUTO-GENERATED from apps/docs/content/hooks/use-roving-focus/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useRovingFocus

> Headless utility hook · [Live documentation](/docs/hooks/use-roving-focus)

WAI-ARIA Roving Tabindex hook managing Arrow, Home, and End navigation (including grid row movement) with automatic focus synchronization.

## Installation

Eject the source into your project:

```bash
npx shinui add use-roving-focus
```

Or import the published package:

```tsx
import { useRovingFocus } from "@punctul/primitives/a11y";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| itemCount * | number | — | Total number of navigable items in the list or group |
| orientation | 'horizontal' \| 'vertical' \| 'both' \| 'grid' | 'vertical' | Arrow key navigation axis; grid uses columns for vertical strides |
| columns | number | undefined | Columns per row for grid orientation; ArrowUp/ArrowDown stride by this value and Home/End move within the row |
| loop | boolean | true | Whether focus loops from the last item back to the first item |
| defaultFocusedIndex | number | 0 | Index of the item initially assigned tabIndex=0 |
| onFocusedIndexChange | (index: number) => void | undefined | Callback fired whenever the active focused index changes |
| focusMode | 'dom' \| 'virtual' | 'dom' | dom moves DOM focus with the roving index; virtual keeps only the active index (aria-activedescendant patterns) |

## Return value

Signature: `UseRovingFocusReturn`

| Return key | Type | Description |
| :--- | :--- | :--- |
| focusedIndex | number | Currently focused item index (0-based) |
| focusIndex | (index: number, options?: FocusOptions) => void | Imperatively moves DOM focus and active index to the specified item |
| setFocusedIndex | (index: number) => void | Sets the active index without immediately focusing the DOM element |
| getItemProps | (index: number) => { tabIndex: number; ref: (node: HTMLElement \| null) => void; onKeyDown: (event: React.KeyboardEvent) => void; onFocus: () => void } | Returns { tabIndex, ref, onKeyDown, onFocus } to spread onto each item |

## Source

/docs/hooks/use-roving-focus

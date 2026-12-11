<!-- AUTO-GENERATED from apps/docs/content/hooks/use-roving-registry/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useRovingRegistry

> Headless utility hook · [Live documentation](/docs/hooks/use-roving-registry)

Id-based registry over useRovingFocus. Items register themselves by stable id and receive roving tabindex props; the order follows the registered nodes' document positions so mounting or conditional items can never produce stale indices. Optional first-character typeahead with a 500ms buffer.

## Installation

Eject the source into your project:

```bash
npx shinui add use-roving-registry
```

Or import the published package:

```tsx
import { useRovingRegistry } from "@punctul/primitives/a11y";
```

## Parameters & options

### Root component

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| orientation | 'horizontal' \| 'vertical' \| 'both' \| 'grid' | 'vertical' | Keyboard navigation direction; grid uses columns for vertical strides |
| loop | boolean | true | Wrap around at the first/last item |
| options.columns | number | undefined | Columns per row for grid orientation; forwarded to useRovingFocus |
| options.typeahead | boolean | false | Printable keys jump to the next item whose label matches the typed prefix |

### useRegisterRovingItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| registry / id / nodeRef / disabled / label | (registry, id: string, nodeRef: RefObject<HTMLElement \| null>, disabled?, label?) => void | — | Companion export from @punctul/primitives/a11y: registers an item for the component's lifetime (label powers typeahead matching) |

## Return value

Signature: `RovingRegistry`

| Return key | Type | Description |
| :--- | :--- | :--- |
| focusedIndex / itemCount | number / number | Live focused index (DOM order) and registered item count |
| registerItem / unregisterItem | (id, node?, label?) => void / (id) => void | Item registration; label powers typeahead matching |
| getItemIndex / getItemProps | (id) => number / (id) => RovingItemProps \| undefined | DOM-ordered index and the roving tabIndex/ref/onKeyDown/onFocus props |
| setFocusedIndex / focusIndex / focusItem | (index) => void / (index, options?) => void / (id) => void | Move roving state (and DOM focus for focusIndex/focusItem) |

## Source

/docs/hooks/use-roving-registry

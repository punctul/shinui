<!-- AUTO-GENERATED from apps/docs/content/hooks/use-virtual-list/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useVirtualList

> Headless utility hook · [Live documentation](/docs/hooks/use-virtual-list)

Core virtualization hook computing visible slices via O(log N) binary search and handling dynamic element measurement.

## Installation

Eject the source into your project:

```bash
npx shinui add use-virtual-list
```

Or import the published package:

```tsx
import { useVirtualList } from "@punctul/primitives/performance";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| itemCount * | number | — | Total number of elements in dataset |
| itemHeight * | number \| ((index: number) => number) | — | Fixed item height in pixels or dynamic height estimator function |
| containerRef * | RefObject<HTMLElement \| null> | — | Ref to the scrollable container element |
| overscan | number | 3 | Number of additional items rendered outside viewport to prevent flickering |
| horizontal | boolean | false | Enable horizontal scrolling layout |
| initialScrollOffset | number | 0 | Initial scroll position in pixels |
| defaultViewportSize | number | 400 | Fallback viewport dimension used during SSR |
| getItemKey | (index) => string \| number | — | Item id used for row keys and cached measurements; pass a new function when items change |
| resetKey | unknown | — | Changing key that clears cached dynamic measurements when the size formula or item-to-row mapping changes (e.g. sort/filter or a new itemHeight function) |

## Return value

Signature: `UseVirtualListReturn`

| Return key | Type | Description |
| :--- | :--- | :--- |
| virtualItems | VirtualItem[] | Slice of currently visible items with calculated index, start, size, end offsets |
| totalSize | number | Total calculated scroll container size in pixels |
| scrollToIndex | (index: number, options?: ScrollToIndexOptions) => void | Smoothly or instantly scrolls container to target item index; ScrollToIndexOptions = { align?: 'start' \| 'center' \| 'end' \| 'auto'; smooth?: boolean } |
| scrollOffset | number | Current scroll offset in pixels |
| viewportSize | number | Current viewport dimension in pixels |
| measureElement | (node: HTMLElement \| null) => (() => void) \| undefined | Measurement ref callback for dynamic item sizes; returns a React 19 ref cleanup function |

## Source

/docs/hooks/use-virtual-list

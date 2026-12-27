<!-- AUTO-GENERATED from apps/docs/content/components/virtual-list/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# VirtualList & InfiniteList

> Client component · [Live documentation](/docs/components/virtual-list)

Virtualized list for 100,000+ items with GPU transforms, dynamic height measurement, and token-driven rows through VirtualListItem. The VirtualListHandle ref exposes scrollToIndex, getScrollOffset, getTotalSize, getViewportSize, getRenderedCount, and getContainer.

## Installation

Eject the source into your project:

```bash
npx shinui add virtual-list
```

Or import the published package:

```tsx
import { InfiniteList, VirtualList, VirtualListItem } from "@punctul/core/virtual-list";
```

## Props

### VirtualList

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly T[] | — | Source array of items to render through virtual windowing |
| itemHeight * | number \| ((index: number, item: T) => number) | — | Static pixel height or dynamic estimator function per item |
| overscan | number | 3 | Number of buffer items rendered outside viewport to prevent blank spots during fast scrolling |
| horizontal | boolean | false | Enables horizontal virtualization |
| density | "compact" \| "default" \| "ultra" | compact | Density scale inherited by VirtualListItem rows |
| initialScrollOffset | number | 0 | Initial scroll position in pixels |
| defaultViewportSize | number | — | Initial viewport size in pixels used by the virtualizer before the container is measured (and as fallback when measurement is unavailable); never rendered to the DOM |
| resetKey | unknown | — | Change to clear cached dynamic item heights when the size formula or item-to-row mapping changes (e.g. after a sort/filter or a new itemHeight function) |
| emptyContent | ReactNode | — | Fallback UI rendered when data array is empty |
| label | string | 'Scrollable list' | Accessible name for the focusable scroll region |
| containerRef | RefObject<HTMLDivElement \| null> | — | Optional external ref attached to scrolling container |
| children * | (item: T, index: number, virtualItem: VirtualItem) => ReactNode | — | Render prop for each visible virtual item |

### VirtualListItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children * | ReactNode | — | Main row content rendered between the optional slots |
| separator | boolean | true | Draws a token-colored separator below the row; the last row hides it |
| interactive | boolean | false | Enables hover and focus-within affordances for clickable rows |
| selected | boolean | false | Applies the selected row background; selection semantics stay with the consumer |
| disabled | boolean | false | Dims the row and exposes aria-disabled |
| startSlot | ReactNode | — | Logical inline-start content rendered before the main text, such as an icon or row identifier; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end content rendered after the main text, such as a badge or timestamp; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |

### InfiniteList

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| onLoadMore * | () => void \| Promise<void> | — | Callback invoked when user scrolls near the end of list |
| hasMore * | boolean | — | Indicates whether additional items exist to be fetched |
| isLoading | boolean | false | Displays loadingIndicator and prevents duplicate fetches |
| loadingIndicator | ReactNode | — | Custom spinner or skeleton shown at bottom while loading |
| endMessage | ReactNode | — | Message rendered once hasMore becomes false |
| rootMargin | string | '200px' | Threshold distance before reaching bottom to trigger onLoadMore |
| children * | (item: T, index: number, virtualItem?: VirtualItem) => ReactNode | — | Render prop per item; virtualItem is passed only in virtualized mode |
| itemHeight | number \| ((index: number, item: T) => number) | 50 | Static item height or dynamic estimator (optional on InfiniteList, required on VirtualList) |
| virtualized | boolean | true | Toggle virtualization; false renders a plain flow-layout fallback |
| density | "compact" \| "default" \| "ultra" | compact | Density scale inherited by VirtualListItem rows in both modes |
| containerRef | RefObject<HTMLDivElement \| null> | — | Optional external ref attached to the scrolling container |

## Source

/docs/components/virtual-list

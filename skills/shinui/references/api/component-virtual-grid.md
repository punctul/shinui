<!-- AUTO-GENERATED from apps/docs/content/components/virtual-grid/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# VirtualGrid

> Client component · [Live documentation](/docs/components/virtual-grid)

Row-virtualized responsive grid for large datasets (galleries, card grids, dashboards). Columns adapt to the measured container width; only visible rows render.

## Installation

Eject the source into your project:

```bash
npx shinui add virtual-list
```

Or import the published package:

```tsx
import { VirtualGrid } from "@punctul/core/virtual-list";
```

## Props

### VirtualGrid

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly T[] | — | Items rendered as grid cells |
| minItemWidth / maxColumns | number / number | 220 / 6 | Responsive column calculation bounds |
| columns | number | — | Fixed column count (overrides responsive calculation) |
| rowHeight / gap | number / number | 180 / 16 | Row geometry in pixels |
| children * | (item, index, { row, column }) => ReactNode | — | Render prop for visible cells |
| overscan | number | 2 | Rows rendered beyond the visible viewport |
| emptyContent | ReactNode | — | Fallback content rendered when the data array is empty |
| label | string | 'Scrollable grid' | Accessible name for the scrollable grid region |

## Source

/docs/components/virtual-grid

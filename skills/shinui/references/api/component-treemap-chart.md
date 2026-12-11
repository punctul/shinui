<!-- AUTO-GENERATED from apps/docs/content/components/treemap-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Treemap Chart

> React Server Component (RSC) · [Live documentation](/docs/components/treemap-chart)

Zero-bundle React Server Component (0 KB JS) calculating squarified 2D rectangular partitions for hierarchical asset and storage visualization.

## Installation

Eject the source into your project:

```bash
npx shinui add treemap-chart
```

Or import the published package:

```tsx
import { TreemapChart } from "@punctul/core/treemap-chart";
```

## Props

### TreemapChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly TreemapDataItem[] | — | Hierarchical data nodes: { label: string; value: number; color?: string; [key: string]: unknown } |
| width | number | 480 | SVG chart width |
| height | number | 260 | SVG chart height |
| gap | number | 3 | Pixel gap between nested squarified treemap cells |
| borderRadius | number | 4 | Border radius of each rectangle tile |
| showLabels | boolean | true | Renders label and percentage text inside tiles that fit |
| color | string | — | Fallback tile color when data items omit color (falls back to the DEFAULT_TREEMAP_COLORS palette) |
| ariaLabel | string | — | Accessible label for the chart SVG |
| formatValue | (value: number) => string | — | Locale-independent value formatter for tile sublabels (default: en-US grouping) |

## Source

/docs/components/treemap-chart

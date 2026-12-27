<!-- AUTO-GENERATED from apps/docs/content/components/treemap-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Treemap Chart

> React Server Component (RSC) · [Live documentation](/docs/components/treemap-chart)

RSC-safe treemap with squarified rectangular partitions for hierarchical data.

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
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly TreemapDataItem[] | — | Hierarchical data nodes: { label: string; value: number; color?: string; pattern?: 1\|2\|3\|4; [key: string]: unknown }; pattern adds a CVD hatch overlay |
| width | number | 480 | SVG chart width |
| height | number | 260 | SVG chart height |
| gap | number | 3 | Pixel gap between nested squarified treemap cells |
| borderRadius | number | 4 | Border radius of each rectangle tile |
| showLabels | boolean | true | Renders label and percentage text inside tiles that fit |
| color | string | — | Fallback tile color when data items omit color (falls back to the DEFAULT_TREEMAP_COLORS palette) |
| ariaLabel | string | — | Accessible label for the chart SVG |
| formatValue | (value: number) => string | — | Formats numeric values in tile titles, sublabels, and the accessible data table (default: String(value)) |

## Source

/docs/components/treemap-chart

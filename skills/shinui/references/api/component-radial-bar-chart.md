<!-- AUTO-GENERATED from apps/docs/content/components/radial-bar-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Radial Bar Chart

> React Server Component (RSC) · [Live documentation](/docs/components/radial-bar-chart)

Zero-bundle React Server Component (0 KB JS) rendering concentric circular progress arcs inspired by Apple Health Activity rings with smooth CSS transitions.

## Installation

Eject the source into your project:

```bash
npx shinui add radial-bar-chart
```

Or import the published package:

```tsx
import { RadialBarChart } from "@punctul/core/radial-bar-chart";
```

## Props

### RadialBarChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly RadialBarItem[] | — | Concentric circular progress series: { label: string; value: number; max?: number; color?: string } |
| size | number | 200 | SVG chart width and height |
| strokeWidth | number | 12 | Thickness of each concentric bar track |
| gap | number | 4 | Spacing between adjacent concentric rings |
| showLegend | boolean | false | Displays the series legend with percentage badges |
| legendPosition | 'top' \| 'bottom' \| 'left' \| 'right' | 'bottom' | Placement of the legend relative to the rings |
| legendIndicator | 'dot' \| 'line' \| 'rect' | 'dot' | Legend marker shape |
| ariaLabel | string | — | Accessible label for the chart SVG |

## Source

/docs/components/radial-bar-chart

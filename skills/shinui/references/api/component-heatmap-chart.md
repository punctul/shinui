<!-- AUTO-GENERATED from apps/docs/content/components/heatmap-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Heatmap Chart

> React Server Component (RSC) · [Live documentation](/docs/components/heatmap-chart)

Zero-bundle React Server Component (0 KB JS) rendering 2D activity density grids with discrete color scales and a gradient legend. Use `HeatmapChartInteractive` from `@punctul/core/heatmap-chart/interactive` for hover/tap tooltips.

## Installation

Eject the source into your project:

```bash
npx shinui add heatmap-chart
```

Or import the published package:

```tsx
import { HeatmapChart } from "@punctul/core/heatmap-chart";
```

## Props

### HeatmapChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | HeatmapDataPoint[] | — | Matrix data points: { x, y, value } |
| xLabels | readonly string[] | — | Column labels along X axis (defaults to the unique data[].x values) |
| yLabels | readonly string[] | — | Row labels along Y axis (defaults to the unique data[].y values) |
| cellSize | number | 14 | Pixel width and height of each heatmap cell |
| gap | number | 3 | Spacing between adjacent cells |
| cellRadius | number | 2 | Border radius for heatmap cell rectangles |
| color | ShinColorProp | 'primary' | Base color used for calculating intensity alpha scale |
| showLabels | boolean | true | Renders row and column text headers |
| colorScale | readonly string[] | — | Explicit discrete color steps from low to high intensity (overrides the `color` alpha scale) |
| emptyColor | string | 'color-mix(in srgb, var(--shin-border) 40%, transparent)' | Fill color for cells with zero or missing values |
| ariaLabel | string | — | Accessible label for the chart SVG |

### HeatmapChartInteractive

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| tooltip | boolean | true | Show the hover/tap tooltip for cells |
| formatValue | (value: number) => string | — | Custom value formatter for the tooltip |

## Source

/docs/components/heatmap-chart

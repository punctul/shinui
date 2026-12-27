<!-- AUTO-GENERATED from apps/docs/content/components/radar-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Radar Chart

> React Server Component (RSC) · [Live documentation](/docs/components/radar-chart)

RSC-safe radar chart with concentric polygon levels, radial spokes, and multi-series data.

## Installation

Eject the source into your project:

```bash
npx shinui add radar-chart
```

Or import the published package:

```tsx
import { RadarChart } from "@punctul/core/radar-chart";
```

## Props

### RadarChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data | readonly RadarPoint[] | — | Radial metrics dataset: { label: string; value: number } |
| series | readonly RadarSeries[] | — | Metric series to plot on radar spider web: { name: string; data: number[]; color?: string; dash?: string; pattern?: 1 \| 2 \| 3 \| 4 } |
| dash | string | — | Stroke dash array applied to single-series `data` polygons (e.g. "6 4") |
| pattern | 1 \| 2 \| 3 \| 4 | — | CVD hatch overlay clipped to single-series `data` polygons; multi-series use `series[].pattern` |
| labels | readonly string[] | — | Categorical spokes around the perimeter (defaults to data[].label; e.g. ['Speed', 'Power', 'Range']) |
| size | number | 300 | Width and height of the radar chart viewBox |
| levels | number | 4 | Number of concentric polygonal grid rings |
| color | ShinColorProp | 'primary' | Primary polygon perimeter and vertex color |
| fillOpacity | number | 0.25 | Internal polygon fill transparency |
| showLabels | boolean | true | Displays spoke attribute names around boundary |
| showDots | boolean | true | Renders dots at data points |
| max | number | — | Maximum domain value used to normalize polygon radii (falls back to the max value in data) |
| formatValue | (value: number) => string | — | Formats numeric metric values in the accessible data table (default: String(value)); axis labels stay categorical |
| ariaLabel | string | — | Accessible label for the chart SVG |

## Source

/docs/components/radar-chart

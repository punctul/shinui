<!-- AUTO-GENERATED from apps/docs/content/components/box-plot-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Box Plot Chart

> React Server Component (RSC) · [Live documentation](/docs/components/box-plot-chart)

Zero-bundle React Server Component (0 KB JS) computing Tukey five-number summaries with whiskers and outlier circles for distribution comparison.

## Installation

Eject the source into your project:

```bash
npx shinui add box-plot-chart
```

Or import the published package:

```tsx
import { BoxPlotChart } from "@punctul/core/box-plot-chart";
```

## Props

### BoxPlotChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, secondary, accent, success, warning, danger, neutral) or a custom CSS color |
| data * | readonly BoxPlotChartDatum[] | — | One raw sample per category: { label: string; values: readonly number[] }; categories without finite values are omitted |
| width | number | 480 | SVG chart width |
| height | number | 240 | SVG chart height |
| showGrid | boolean | true | Renders horizontal value grid lines |
| showOutliers | boolean | true | Renders circles for values outside the 1.5 × IQR Tukey fences |
| formatValue | (value: number) => string | — | Locale-independent value formatter for box titles and data-table rows (default: en-US grouping) |
| ariaLabel | string | — | Accessible label for the chart SVG |
| showDataTable | boolean | false | Renders the accessible data table visibly below the chart |

## Source

/docs/components/box-plot-chart

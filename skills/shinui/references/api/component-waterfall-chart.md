<!-- AUTO-GENERATED from apps/docs/content/components/waterfall-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Waterfall Chart

> React Server Component (RSC) · [Live documentation](/docs/components/waterfall-chart)

Zero-bundle React Server Component (0 KB JS) that accumulates signed deltas into floating bars with connectors, showing how each step moves a running total.

## Installation

Eject the source into your project:

```bash
npx shinui add waterfall-chart
```

Or import the published package:

```tsx
import { WaterfallChart } from "@punctul/core/waterfall-chart";
```

## Props

### WaterfallChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly WaterfallChartDatum[] | — | Ordered steps: { label: string; value: number }, where value is the signed change applied to the running total |
| width | number | 480 | SVG chart width |
| height | number | 240 | SVG chart height |
| increaseColor | ShinColorProp | 'success' | Bar color for positive deltas |
| decreaseColor | ShinColorProp | 'danger' | Bar color for negative deltas |
| showGrid | boolean | true | Renders horizontal value grid lines |
| showLabels | boolean | true | Renders category labels under the bars |
| formatValue | (value: number) => string | — | Locale-independent value formatter for bar titles and the data table (default: en-US grouping) |
| ariaLabel | string | — | Accessible label for the chart SVG |
| showDataTable | boolean | false | Renders the accessible data table visibly below the chart |

## Source

/docs/components/waterfall-chart

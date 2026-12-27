<!-- AUTO-GENERATED from apps/docs/content/components/funnel-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Funnel Chart

> React Server Component (RSC) · [Live documentation](/docs/components/funnel-chart)

RSC-safe funnel chart with trapezoidal stages and automatic drop-off and retention labels.

## Installation

Eject the source into your project:

```bash
npx shinui add funnel-chart
```

Or import the published package:

```tsx
import { FunnelChart } from "@punctul/core/funnel-chart";
```

## Props

### FunnelChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly FunnelStage[] | — | Stage progression data array: { label: string; value: number; color?: string; pattern?: 1 \| 2 \| 3 \| 4 } |
| width | number | 480 | SVG chart width |
| height | number | 280 | SVG chart height |
| gap | number | 4 | Pixel spacing between consecutive funnel tiers |
| showPercentages | boolean | true | Renders drop-off conversion percentages relative to top stage |
| color | string | — | Primary theme gradient color |
| ariaLabel | string | — | Accessible label for the chart SVG |
| formatValue | (value: number) => string | — | Formats numeric values in stage badges, titles, and the accessible data table (default: String(value)) |

## Source

/docs/components/funnel-chart

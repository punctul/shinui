<!-- AUTO-GENERATED from apps/docs/content/components/donut-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Donut & Ring Chart

> React Server Component (RSC) · [Live documentation](/docs/components/donut-chart)

RSC-safe donut chart for single-value progress rings or multi-segment category distributions.

## Installation

Eject the source into your project:

```bash
npx shinui add donut-chart
```

Or import the published package:

```tsx
import { DonutChart } from "@punctul/core/donut-chart";
```

## Props

### DonutChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| value | number | — | Numeric value for single-gauge donut |
| total | number | 100 | Total denominator for calculating percentage |
| segments | DonutSegment[] | — | Multi-segment slice definitions: { label, value, color, pattern? }; pattern (1-4) adds a dashed/dotted ring texture and legend hatch |
| size | number | 160 | Diameter width and height of the donut in pixels |
| strokeWidth | number | 14 | Thickness of the donut ring stroke |
| color | ShinColorProp | 'primary' | Color for single-value donut ring |
| centerContent | ReactNode | — | Custom UI rendered inside the hollow center hole |
| showLegend | boolean | auto (true with segments) | Render the visual legend; defaults to on for multi-segment data |
| legendPosition | 'top' \| 'bottom' \| 'left' \| 'right' | 'bottom' | Placement of the legend relative to the ring |
| legendIndicator | 'dot' \| 'line' \| 'rect' | 'dot' | Legend marker shape |
| formatValue | (value: number) => string | — | Formats raw numeric values in the accessible data table (default: String(value)); legend percentages stay derived |
| ariaLabel | string | 'Donut chart' | Accessible label for the chart SVG |

## Source

/docs/components/donut-chart

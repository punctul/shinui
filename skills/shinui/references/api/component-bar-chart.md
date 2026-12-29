<!-- AUTO-GENERATED from apps/docs/content/components/bar-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Bar Chart

> Client component · [Live documentation](/docs/components/bar-chart)

SVG bar chart with rounded bars, vertical or horizontal layout, automatic scale calculation, and hover tooltips.

## Installation

Eject the source into your project:

```bash
npx shinui add bar-chart
```

Or import the published package:

```tsx
import { BarChart } from "@punctul/core/bar-chart";
```

## Props

### BarChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly (number \| ChartDataPoint \| Record<string, unknown>)[] | — | Source dataset array |
| series | ChartSeries[] | — | Configured bar series keys, color tokens, and pattern (CVD hatch overlay 1-4) |
| xKey | string | — | Field name in data objects for categorical X labels |
| barMode | 'grouped' \| 'stacked' | 'grouped' | Layout mode for multi-series bars |
| layout | 'vertical' \| 'horizontal' | 'vertical' | Bar orientation axis |
| width | number | 400 | Chart SVG width |
| height | number | 220 | Chart SVG height |
| color | ShinColorProp | 'primary' | Primary bar color token |
| barRadius | number | 4 | Corner border radius for bar rectangles |
| showGrid | boolean \| ChartGridConfig | true | Renders background dashed grid guidelines |
| showLabels | boolean | true | Displays categorical tick labels under bars |
| xTicksCount | number | 12 | Maximum number of visible ticks on X axis |
| maxPoints | number | 500 | Maximum bars rendered; larger category datasets are evenly sampled before layout |
| interactive | boolean | true | Enables hover highlight and value popover |
| formatTickX | (val: string \| number, index: number) => string \| number | — | Custom formatter for X-axis tick labels |
| formatTickY | (val: number) => string \| number | — | Custom formatter for Y-axis tick labels (axis only; legacy fallback for tooltip and reference labels when formatValue is omitted) |
| formatValue | (value: number) => string | — | Formats numeric values in tooltips, labels, and the accessible data table (default: String(value)); axis ticks use formatTickX/formatTickY |
| legend | boolean \| ChartLegendProps | false | Show chart legend or legend config (auto-enabled when series is provided) |
| padding | ChartPadding | — | Outer padding offsets (per-side: top 16, right 16, bottom 32 or 16 when showLabels is false, left 36) |
| ariaLabel | string | — | Accessible label for the chart SVG |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| referenceLines | readonly { value, label?, stroke?, strokeDasharray? }[] | — | Horizontal threshold/target lines on the value axis with optional labels |
| referenceAreas | readonly ChartReferenceArea[] | — | Shaded bands with optional labels; axis='y' is the value band and axis='x' the category index in vertical layouts, swapped in horizontal layouts |
| xDomain | readonly [number, number] | — | Controlled absolute source-index range (brush zoom) |
| onBrushChange | (domain: [number, number] \| null) => void | — | Drag-to-select absolute index range; a plain click clears the domain. Enables the brush overlay |
| brushLabels | { instructions?: string; visibleRange?: (from: number, to: number) => string } | — | Localized screen-reader instructions and range announcement for the brush |
| syncId | string | — | Shares the hover crosshair/index across charts with the same id |

## Source

/docs/components/bar-chart

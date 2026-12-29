<!-- AUTO-GENERATED from apps/docs/content/components/line-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Line Chart

> Client component · [Live documentation](/docs/components/line-chart)

SVG line chart with monotone cubic splines, LTTB downsampling for large datasets, and interactive crosshair tooltips.

## Installation

Eject the source into your project:

```bash
npx shinui add line-chart
```

Or import the published package:

```tsx
import { LineChart } from "@punctul/core/line-chart";
```

## Props

### LineChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly (number \| ChartDataPoint \| Record<string, unknown>)[] | — | Sequential dataset array |
| series | ChartSeries[] | — | Multi-line series definitions with separate keys, colors, dash (stroke), and pattern (CVD hatch/dash fallback) |
| xKey | string | — | Field name representing horizontal X axis |
| width | number | 480 | SVG chart width |
| height | number | 240 | SVG chart height |
| color | ShinColorProp | 'primary' | Primary line stroke color token |
| curve | 'linear' \| 'monotone' | 'monotone' | Interpolation smoothing curve |
| strokeWidth | number | 2 | Line path stroke thickness in pixels |
| showDots | boolean | true | Renders circle markers on vertices |
| showGrid | boolean \| ChartGridConfig | true | Renders background dashed grid guidelines |
| interactive | boolean | true | Enables hover crosshair and value tooltips |
| maxPoints | number | 500 | LTTB algorithm downsampling threshold for 60 FPS performance on 100k+ points |
| padding | ChartPadding | { top: 20, right: 20, bottom: 32, left: 40 } | Inner chart margin around axes (per-side values with no single default) |
| showLabels | boolean | true | Show category/timestamp labels along the X axis |
| xTicksCount | number | 6 | Target maximum number of X-axis tick labels to show |
| formatTickX | (val: string \| number, index: number) => string \| number | — | Custom formatter for X-axis tick labels |
| formatTickY | (val: number) => string \| number | — | Custom formatter for Y-axis tick labels (axis only; legacy fallback for tooltip and reference labels when formatValue is omitted) |
| formatValue | (value: number) => string | — | Formats numeric values in tooltips, labels, and the accessible data table (default: String(value)); axis ticks use formatTickX/formatTickY |
| legend | boolean \| ChartLegendProps | false | Show chart legend or legend config (auto-enabled when series is provided) |
| tooltipValueLabel | string | 'Value' | Custom label for the tooltip value item |
| pointLabelPrefix | string | 'Point' | Custom prefix for point titles when the data label is absent |
| ariaLabel | string | — | Accessible label for the chart SVG |
| xAxisLabel | string | — | Optional x-axis title rendered below the plot |
| yAxisLabel | string | — | Optional y-axis title rendered beside the plot |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| referenceLines | readonly ChartReferenceLine[] | — | Horizontal reference/threshold lines on the value axis |
| referenceAreas | readonly ChartReferenceArea[] | — | Shaded reference bands on the value or index axis |
| syncId | string | — | Shares the hover crosshair with other charts using the same id |
| xDomain | readonly [number, number] | — | Controlled absolute source-index range used for zoom and brushing |
| onBrushChange | (domain: [number, number] \| null) => void | — | Fired with the brushed absolute source-index range; a plain click clears it (null) |
| brushLabels | { instructions?: string; visibleRange?: (from: number, to: number) => string } | — | Localized screen-reader instructions and range announcement for the brush |

### LineChart | AreaChart | BarChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| referenceLines | { value, label?, stroke?, strokeDasharray? }[] | — | Horizontal threshold/target lines on the value axis with optional labels |
| referenceAreas | readonly ChartReferenceArea[] | — | Shaded value bands (axis="y") or absolute index bands (axis="x") with optional labels; BarChart swaps these axes in horizontal layout |
| syncId | string | — | Shares the hover crosshair/index across charts with the same id |
| xDomain | readonly [number, number] | — | Controlled absolute source-index range (brush zoom) |
| onBrushChange | (domain: [number, number] \| null) => void | — | Drag-to-select absolute index range; a plain click clears the domain. Enables the brush overlay |

## Source

/docs/components/line-chart

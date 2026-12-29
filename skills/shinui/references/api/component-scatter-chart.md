<!-- AUTO-GENERATED from apps/docs/content/components/scatter-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Scatter & Bubble Chart

> Client component · [Live documentation](/docs/components/scatter-chart)

SVG bubble chart with variable point radius, grid lines, and interactive coordinate tooltips.

## Installation

Eject the source into your project:

```bash
npx shinui add scatter-chart
```

Or import the published package:

```tsx
import { ScatterChart } from "@punctul/core/scatter-chart";
```

## Props

### ScatterChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly ScatterPoint[] | — | 2D coordinate points array: { x: number; y: number; z?: number; label?: string; series?: string; color?: ShinColorProp } |
| series | readonly ScatterSeries[] | — | Series definitions: { key, label, color?, shape?: 'circle' \| 'square' \| 'diamond', pattern?: 1 \| 2 \| 3 \| 4 }; points opt in via `series: key` |
| shape | 'circle' \| 'square' \| 'diamond' | 'circle' | Default marker shape for points without a series shape |
| pattern | 1 \| 2 \| 3 \| 4 | — | Default CVD hatch overlay for points without a series pattern; series patterns appear on the legend swatches |
| width | number | 480 | SVG chart width |
| height | number | 260 | SVG chart height |
| color | ShinColorProp | 'primary' | Fallback point color when neither series nor point color is provided |
| pointRadius | number | 4 | Default radius in pixels for points without individual size |
| maxBubbleRadius | number | 18 | Maximum bubble size for 3-variable scatter plots |
| bubbleScale | 'area' \| 'radius' | 'area' | Encode z magnitude by bubble area (recommended) or radius |
| hitPadding | number | 6 | Extra hover hit-area around each bubble in pixels |
| showLabelsX / showLabelsY | boolean / boolean | true / true | Show tick labels on each axis |
| formatTickX / formatTickY | (value, index) => string \| number | — | Format numeric tick labels on each axis |
| formatValue | (value: number) => string | — | Formats numeric X, Y, and bubble-size values in tooltips, the bubble-size legend, and the accessible data table (default: String(value)); axis ticks use formatTickX/formatTickY |
| xLabel / yLabel | string / string | — | Axis titles rendered next to the ticks |
| legend | boolean \| ChartLegendProps | false | Show or configure the series legend |
| legendPosition | 'top' \| 'bottom' \| 'left' \| 'right' | 'top' | Default legend placement when `legend` is a boolean |
| sizeLegend | boolean | false | Show the bubble size scale legend when z values are present |
| sizeLegendLabel | string | 'Bubble size' | Title and accessible name of the size legend |
| maxPoints | number | 500 | Evenly-spaced render cap for very large scatter datasets (keep at or below 500 to match the chart point budget) |
| tooltipXLabel / tooltipYLabel / tooltipZLabel | string | 'X' / 'Y' / 'Z (Size)' | Custom labels for tooltip values |
| pointLabelPrefix | string | 'Point' | Fallback tooltip title prefix when a point has no label |
| showGrid | boolean \| ChartGridConfig | true | Renders Cartesian background grid lines |
| interactive | boolean | true | Enables hover tooltips displaying point coordinates |
| padding | ChartPadding | — | Outer padding offsets (per-side: top 20, right 24, bottom 32, left 40) |
| ariaLabel | string | — | Accessible label for the chart SVG |

## Source

/docs/components/scatter-chart

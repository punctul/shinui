<!-- AUTO-GENERATED from apps/docs/content/components/candlestick-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Candlestick Chart

> Client component · [Live documentation](/docs/components/candlestick-chart)

Financial trading OHLC (Open, High, Low, Close) chart in pure SVG with bullish (green) and bearish (red) wicks, price grid lines, and interactive inspection.

## Installation

Eject the source into your project:

```bash
npx shinui add candlestick-chart
```

Or import the published package:

```tsx
import { CandlestickChart } from "@punctul/core/candlestick-chart";
```

## Props

### CandlestickChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| emptyContent | ReactNode | 'No data available' | Custom message for the empty-data placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| data * | readonly CandlestickDataPoint[] | — | Financial OHLC data array: { label: string \| number, open, high, low, close } |
| width | number | 480 | Chart SVG width in pixels |
| height | number | 240 | Chart SVG height in pixels |
| bullishColor | ShinColorProp | 'success' | Color for candles where close >= open |
| bearishColor | ShinColorProp | 'danger' | Color for candles where close < open |
| showGrid | boolean | true | Renders price level grid guidelines |
| maxPoints | number | 500 | Maximum candles rendered; larger datasets are evenly sampled before layout |
| padding | ChartPadding | { top: 20, right: 24, bottom: 32, left: 44 } | Chart boundary padding |
| formatValue | (value: number) => string | — | Formats numeric OHLC values in tooltips and the accessible data table (default: String(value)); percentage change stays derived |
| ariaLabel | string | — | Accessible label for the chart SVG |
| labels | { period?: string; open?: string; high?: string; low?: string; close?: string } | — | Localized field names for the tooltip and the accessible data table; missing keys stay in English |
| interactive | boolean | true | Enables hover tracking and the value tooltip |

## Source

/docs/components/candlestick-chart

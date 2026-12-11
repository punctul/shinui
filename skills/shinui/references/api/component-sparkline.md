<!-- AUTO-GENERATED from apps/docs/content/components/sparkline/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Sparkline

> React Server Component (RSC) · [Live documentation](/docs/components/sparkline)

Ultra-compact React Server Component for inline metric trends, KPI cards, and data table cells with zero JavaScript runtime.

## Installation

Eject the source into your project:

```bash
npx shinui add sparkline
```

Or import the published package:

```tsx
import { Sparkline } from "@punctul/core/sparkline";
```

## Props

### Sparkline

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly (number \| ChartDataPoint)[] | — | Array of numeric values for inline micro-chart rendering |
| width | number | 120 | Width in pixels (ideal for table cells and stat cards) |
| height | number | 36 | Height in pixels |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| color | ShinColorProp | 'primary' | Stroke line and gradient color |
| strokeWidth | number | 2 | Path stroke width in pixels |
| curve | 'linear' \| 'monotone' | 'monotone' | Curve smoothing method |
| showArea | boolean | true | Renders gradient area fill under line |
| showPoints | boolean | false | Renders a dot at the last data point only (not at both ends) |
| ariaLabel | string | — | Accessible label for the sparkline SVG (falls back to the aria-label attribute, then to `Trend chart from <min> to <max>`) |
| animate | boolean | true | Draws the series in on mount; automatically disabled under prefers-reduced-motion |

## Source

/docs/components/sparkline

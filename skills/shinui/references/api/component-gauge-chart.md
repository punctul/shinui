<!-- AUTO-GENERATED from apps/docs/content/components/gauge-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Gauge Chart

> React Server Component (RSC) · [Live documentation](/docs/components/gauge-chart)

RSC-safe radial gauge chart with configurable sweep angles (180°–300°) and threshold zones.

## Installation

Eject the source into your project:

```bash
npx shinui add gauge-chart
```

Or import the published package:

```tsx
import { GaugeChart } from "@punctul/core/gauge-chart";
```

## Props

### GaugeChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| fullWidth | boolean | false | Stretch the chart to fill its container width; height follows the design width/height ratio |
| loading | boolean | false | Shows the shared chart loading placeholder instead of marks |
| error | ReactNode | — | Error message; renders the shared chart error placeholder |
| accessibleData | boolean | true | Renders a visually hidden semantic data table mirroring the chart data |
| showDataTable | boolean | false | Renders the semantic data table visibly below the chart |
| animate | boolean | true | Draws the chart in on mount; automatically disabled under prefers-reduced-motion |
| value * | number | — | Current gauge needle or arc value |
| min | number | 0 | Minimum scale value |
| max | number | 100 | Maximum scale value |
| size | number | 180 | Diameter width of gauge arc |
| strokeWidth | number | 14 | Thickness of the gauge arc band |
| sweepAngle | number | 240 | Angular sweep range in degrees (e.g. 180 for semi-circle, 240 for standard speedometer) |
| showThresholdTicks | boolean | true | Draw the small tick marks across the arc at each threshold value |
| thresholdTickOverhang | number | 2 | Extra tick length around the stroke in pixels; the outer edge is clamped inside the SVG box |
| color | ShinColorProp | 'primary' | Default arc color |
| thresholds | readonly GaugeThreshold[] | — | Color zones where each threshold is a lower bound { value: number; color: string }; the color of the highest threshold whose value <= current value is used (thresholds act as lower bounds, not upper bounds) |
| centerContent | ReactNode | — | Custom label or value readout rendered at the center |
| formatValue | (value: number) => string | — | Formats numeric values and bounds in the aria-label, caption, and accessible data table (default: String(value)) |
| ariaLabel | string | — | Accessible label for the chart SVG |

## Source

/docs/components/gauge-chart

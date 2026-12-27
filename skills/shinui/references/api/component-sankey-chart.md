<!-- AUTO-GENERATED from apps/docs/content/components/sankey-chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Sankey Chart

> React Server Component (RSC) · [Live documentation](/docs/components/sankey-chart)

Layered flow diagram for budgets, funnels, and journeys. Pure SVG with proportional ribbons and a hidden data table.

## Installation

Eject the source into your project:

```bash
npx shinui add sankey-chart
```

Or import the published package:

```tsx
import { SankeyChart } from "@punctul/core/sankey-chart";
```

## Props

### SankeyChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| nodes | readonly SankeyChartNode[] | — | Flow nodes with unique `id`, optional `label`, per-node `color`, and optional `pattern` (1-4) hatch overlay on the node bar |
| links | readonly SankeyChartLink[] | — | Directed links (`source`, `target`, positive `value`). Cycles are tolerated; backward links are dropped. |
| width | number | 560 | SVG viewBox width in pixels |
| height | number | 280 | SVG height in pixels |
| nodeWidth | number | 14 | Node bar width in pixels |
| nodePadding | number | 8 | Vertical gap between nodes in the same layer |
| color | ShinColorProp | — | Fallback node/link color; per-node `color` wins, otherwise the series palette |
| formatValue | (value: number) => string | — | Formats numeric flow and node values in titles and the accessible data table (default: String(value)) |
| showLabels | boolean | true | Render node labels beside the bars |
| ariaLabel | string | — | Accessible label for the chart SVG |
| animate | boolean | true | Fade/scale marks in on mount; disabled under prefers-reduced-motion |
| accessibleData | boolean | true | Render a visually hidden data table mirroring the flows |
| showDataTable | boolean | false | Render the accessible data table visibly below the chart |
| fullWidth | boolean | false | Stretch to the container width and keep the design aspect ratio |
| loading | boolean | false | Render the shared loading placeholder |
| error | ReactNode | — | Render the shared error placeholder |
| emptyContent | ReactNode | — | Custom message for the empty state |

## Source

/docs/components/sankey-chart

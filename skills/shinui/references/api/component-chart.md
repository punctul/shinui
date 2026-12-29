<!-- AUTO-GENERATED from apps/docs/content/components/chart/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Chart Primitives & Engine

> React Server Component (RSC) · [Live documentation](/docs/components/chart)

The shared SVG chart engine behind every ShinUI chart: scale and layout computation, grid and axis primitives, legends, reference lines, tooltips, hover interaction and brush zoom. Compose bespoke charts without any third-party dependency.

## Installation

Eject the source into your project:

```bash
npx shinui add chart
```

Or import the published package:

```tsx
import { ChartGrid } from "@punctul/core/chart";
import { ChartTooltip, useChartLayout } from "@punctul/core/chart/interactive";
```

## Props

### useChartLayout

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | (number \| ChartDataPoint \| Record<string, unknown>)[] | — | Sequential dataset; numbers and plain records are normalized first |
| width / height * | number / number | — | SVG viewport size in pixels used for every scale computation |
| customPadding | ChartPadding \| undefined | — | Per-side plot padding overrides (top / right / bottom / left) |
| maxPoints * | number | — | LTTB downsampling threshold applied before layout; built-in charts pass 500 |
| curve * | 'monotone' \| 'linear' | — | Spline interpolation used to build the series linePath |
| series | readonly ChartSeries[] | — | Multi-series definitions ({ key, label, color?, active?, dash?, pattern? }). dash sets the stroke dasharray; pattern (1-4) adds a CVD hatch overlay or uses the pattern dash fallback on lines |
| defaultColor | ShinColorProp | 'primary' | Fallback stroke color when a series declares none |
| xKey | string | — | Field used as the X category/timestamp label |

### ChartGrid

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| width / height * | number / number | — | SVG viewport size in pixels used to position every grid element |
| pad * | Required<ChartPadding> | — | Plot area padding — forward the pad returned by useChartLayout |
| scaleX / scaleY * | (index: number) => number / (value: number) => number | — | Scale functions used to place ticks and lines |
| linesX / linesY | readonly number[] | — | Precomputed pixel positions of vertical / horizontal grid lines |
| labelsX / labelsY | { x, text }[] / { y, text }[] | — | Tick labels anchored to computed pixel positions |
| ticksX / ticksY | readonly (number \| string)[] / readonly number[] | — | Raw tick values rendered through the format functions |
| horizontal | boolean | true | Draws horizontal value grid lines |
| vertical | boolean | false | Draws vertical category grid lines |
| strokeDasharray | string | '3 3' | Dash pattern of the grid lines |
| stroke | string | 'var(--shin-border)' | Grid line stroke color token |
| strokeWidth | number | 1 | Grid line thickness in pixels |
| showLabelsY | boolean | true | Renders the formatted Y tick labels |
| showLabelsX | boolean | false | Renders the formatted X tick labels |
| formatTickY | (val: number) => string \| number | (val) => Math.round(val) | Formats the Y tick values |
| formatTickX | (val: number \| string, index: number) => string \| number | (val) => String(val) | Formats the X tick values |

### ChartLegend

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| items * | readonly ChartLegendItem[] | — | { key, label, color, active?, value?, pattern?, dash? } legend rows; empty renders nothing. pattern (1-4) overlays a hatch texture on the indicator (best with indicator='rect'); dash draws a dashed line indicator |
| position | 'top' \| 'bottom' \| 'left' \| 'right' | 'top' | Placement of the legend block inside the chart container |
| align | 'start' \| 'center' \| 'end' | 'end' | Alignment of the legend rows along the legend bar |
| indicator | 'dot' \| 'line' \| 'rect' | 'dot' | Series color swatch shape |
| onToggle | (key: string) => void | — | Series toggle handler; omit for a static legend |
| onHoverSeries | (key: string \| null) => void | — | Called on legend item hover/focus to highlight a series and dim siblings |
| ariaLabel | string | 'Chart legend' | Accessible name for the legend list |
| toggleLabel | (label: string) => string | (label) => 'Toggle series ' + label | Builds the accessible label for each interactive series toggle |

### ChartReferenceLines

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| lines * | readonly ChartReferenceLine[] | — | { value, label?, stroke?, strokeDasharray? }[] threshold lines |
| scaleY | (value: number) => number | — | Value scale used to place horizontal lines |
| scaleX | (value: number) => number | — | Value scale used to place vertical lines |
| pad * | Required<ChartPadding> | — | Plot area padding; lines span only the inner plot |
| width * | number | — | SVG width used to span each horizontal line across the plot |
| height | number | — | SVG height used to span each vertical line across the plot |
| orientation | 'horizontal' \| 'vertical' | 'horizontal' | Orientation of the threshold lines |
| formatValue | (value: number) => string \| number | — | Formats the reference line label |
| minValue / maxValue | number / number | — | Lines outside this value domain are skipped |

### ChartReferenceAreas

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| areas * | readonly ChartReferenceArea[] | — | { axis: 'x' \| 'y', from, to, label?, color?, opacity?, stroke?, strokeDasharray? }[]; color/stroke accept ShinColorProp tokens or CSS colors |
| scaleX / scaleY * | (value: number) => number | — | Index and value scales used to place each band |
| indexAxis | 'x' \| 'y' | 'x' | Axis carrying the data index; horizontal bar charts use 'y' |
| indexOffset / indexCount * | number / number | — | Visible index window; x bands are expressed as absolute source indices |
| indexBandSize | number | — | Category slot size for bar charts so index bands cover the full slot |
| minValue / maxValue | number / number | — | Value bands outside this domain are clipped or skipped |
| pad | Required<ChartPadding> | — | Chart padding reserve; bands are clipped to the plot area |
| width | number | — | SVG viewport width |
| height | number | — | SVG viewport height |
| formatValue | (value: number) => string \| number | — | Formats the value-axis boundary labels |

### ChartTooltip

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | ChartTooltipData \| null | — | { x, y, title?, items: { label, value, color? }[] } in pixels; null renders nothing |

### useChartBrush

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| enabled * | boolean | — | Turns brush selection on (built-in charts pass Boolean(onBrushChange)) |
| count * | number | — | Number of indices in the visible data window |
| scaleX * | (index: number) => number | — | Maps an index to its coordinate along the brush orientation (X for line/area, category Y for horizontal bars) |
| pad * | Required<ChartPadding> | — | Plot area padding; the brush is clamped inside it |
| width * | number | — | SVG width used to convert pointer coordinates |
| height * | number | — | SVG height used to convert pointer coordinates and size the brush rect |
| orientation | 'x' \| 'y' | 'x' | Axis carrying the data index; use 'y' for horizontal bar charts so drags and arrows map to categories |
| indexOffset | number | 0 | Absolute source index of the first visible point; committed domains are absolute |
| onBrushChange | (domain: [number, number] \| null) => void | — | Receives the selected absolute index range; a plain click clears it (null) |
| lastDomain | [number, number] \| null | — | Last committed absolute domain, useful for aria-live announcements |

### useChartInteraction

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| normalized * | readonly ChartDataPoint[] | — | Normalized points returned by useChartLayout |
| scaleX / scaleY * | (index: number) => number / (value: number) => number | — | Scales used to convert the pointer position into a point index |
| color * | string | — | Default series color reported in the tooltip |
| interactive * | boolean | — | Enables hover tracking (pass false to disable the tooltip) |
| series | readonly ChartSeries[] | — | Multi-series definitions reported as tooltip rows |
| tooltipLabel | string | 'Value' | Label of the tooltip value row |
| pointLabelPrefix | string | 'Point' | Fallback tooltip title prefix when a point has no label |

### useSyncChartIndex

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| syncId * | string \| undefined | — | Shared group id; pass undefined to opt out of cross-chart sync |
| owner * | string | — | Stable id of the calling chart (use React useId) |
| pointCount * | number | — | Point count used to normalize the synced position across charts |

### Utilities

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| DEFAULT_SERIES_COLORS | readonly ShinColorProp[] | — | Fallback series palette (chart-1 … chart-8 intent names) |
| normalizeData(data, xKey?) | ChartDataPoint[] | — | Coerces numbers and records into { label, value } points |
| getSampledIndices(total, maxTicks?) | number[] | maxTicks = 6 | Picks evenly spaced indices for the X tick labels |
| publishSyncPosition / getSyncPosition | (syncId, owner, position) => void / (syncId) => SyncEntry \| null | — | Manual access to the cross-chart sync bus |
| DEFAULT_CHART_COLORS | readonly string[] | — | CSS-variable categorical palette (`var(--shin-chart-1)` … `var(--shin-chart-8)`) for direct SVG fills; components use the Intent Channel through DEFAULT_SERIES_COLORS |

### ChartDataTable

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| columns / rows / caption | readonly string[] / readonly (readonly (string \| number)[])[] / ReactNode | — | Visually hidden semantic <table> mirroring chart data (.shin-sr-text); first column is the category axis and the rest are series |
| maxRows | number | 200 | Maximum rows rendered; larger tables are sampled with the first and last rows preserved |
| totalRows | number | — | Source row count when `rows` is already sampled (defaults to rows.length) |
| visible | boolean | false | Render the table visibly below the chart instead of only for assistive technology |

### buildChartDataTable

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| normalized / series / categoryLabel / formatValue | readonly ChartDataPoint[] / readonly { key, label }[] / string / ((value: number) => string \| number)? | — | Builds the { columns, rows } model for <ChartDataTable> from normalized points and resolved series, optionally formatting numeric value cells |

### useSeriesToggle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| series / data / xDomain | readonly ChartSeries[] / ChartInputData / readonly [number, number] | — | Legend-driven series visibility state; returns { computedSeries, visibleData, handleToggleSeries } |

### useChartSyncPublisher

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| syncId / ownerId / hoverIndex / pointCount | string \| undefined / string / number \| null / number | — | Publishes the local hover index (normalized by point count) onto the shared cross-chart sync bus |

## Return value

### useChartLayout

| Return key | Type | Description |
| :--- | :--- | :--- |
| normalized | readonly ChartDataPoint[] | Normalized points ({ label, value, … }) used for scaling |
| pad | Required<ChartPadding> | Resolved plot padding — feed ChartGrid, ChartReferenceLines and the brush overlay |
| chartWidth / chartHeight | number / number | Inner plot dimensions after padding |
| scaleX / scaleY | (index: number) => number / (value: number) => number | Index scale and value scale functions |
| points | [number, number][] | Pixel coordinates of the primary series |
| linePath | string | SVG path d for the primary series (monotone cubic or linear) |
| seriesPaths | readonly SeriesPathResult[] | { key, label, color, active, pattern?, dash?, points, linePath } for every series |
| minVal / maxVal | number / number | Value domain, used to clip reference lines and format tick labels |
| gridTicks | number[] | Y tick values to feed ChartGrid ticksY |
| ticksX | (string \| number)[] | X tick labels derived from the data labels |

### useChartBrush

| Return key | Type | Description |
| :--- | :--- | :--- |
| rect | { x: number; y: number; width: number; height: number } \| null | Current selection rectangle in SVG pixels; spread it onto the brush <rect> |
| cursor | number \| null | Keyboard brush cursor index |
| handlePointerDown / Move / Up / Cancel | (e: PointerEvent<SVGSVGElement>) => void | Pointer handlers to spread onto the chart <svg> |
| handleKeyDown | (e: KeyboardEvent<SVGSVGElement>) => void | Keyboard brush control (Left/Right arrows for X, Up/Down for Y, Shift to extend, Enter/Escape) |

### useChartInteraction

| Return key | Type | Description |
| :--- | :--- | :--- |
| tooltip | ChartTooltipData \| null | Tooltip payload — feed straight into <ChartTooltip data={tooltip} /> |
| hoverIndex | number \| null | Currently hovered X index (combine with useSyncChartIndex) |
| handleMouseEnter / handleMouseMove | (e: MouseEvent<SVGSVGElement>) => void | Hover handlers to spread onto the chart <svg> |
| handleMouseLeave | () => void | Clears the hover state |

### useSyncChartIndex

| Return key | Type | Description |
| :--- | :--- | :--- |
| syncedIndex | number \| null | Hover index published by a peer chart in the same sync group |

## Source

/docs/components/chart

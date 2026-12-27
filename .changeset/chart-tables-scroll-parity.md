---
"@punctul/core": minor
"shinui": patch
---

Align chart pattern geometry, expose visible data tables consistently, and add horizontal scroll affordances.

- Charts: `showDataTable` is now available on `ScatterChart`, `DonutChart`, `RadialBarChart`, `FunnelChart`, `RadarChart`, `TreemapChart`, `HeatmapChart`, `GaugeChart`, and `CandlestickChart` (default `false`). Visible tables render in a horizontally scrollable wrapper so wide datasets never widen the page on small screens.
- Charts: `SankeyChartNode.pattern` adds CVD hatch overlays on Sankey node bars; links continue to rely on color, labels, and the accessible flow table.
- Pattern geometry: diagonal hatch overlays now use true perpendicular spacing matching CSS legend gradients and SVG tiles (patterns 1–2 at 7px with 2px strokes, pattern 3 at 8px with 1.5px strokes, pattern 4 on an 8px dot grid).
- ScrollArea: horizontal and two-axis scroll areas add a scroll-driven inline edge fade affordance for touch/coarse pointers, honoring `prefers-reduced-motion` while keeping the transparent surface contract.
- Docs: default compact density lists and Theme Studio export notes updated; chart playgrounds include the new visible data-table controls and Sankey node patterns.

---
"@punctul/tokens": minor
"@punctul/core": minor
"shinui": patch
---

Improve data visualization encodings, table semantics, reading measure, and scroll affordances.

- Charts: `ChartSeries.dash`/`pattern`, `DonutSegment.pattern`, `TreemapDataItem.pattern`, `RadialBarItem.pattern`, `FunnelStage.pattern`, `RadarSeries.dash`/`pattern` (also top-level `RadarChart dash`/`pattern`), and `ScatterSeries.shape`/`pattern` (plus top-level `ScatterChart shape`/`pattern`) add non-color encodings (stroke dashes, SVG hatch/dot textures, marker shapes); legend swatches mirror `pattern`/`dash`. Pattern ink is now adaptive to fill lightness (`--shin-chart-pattern-ink-adaptive`, white on dark fills / black on light fills at 45% alpha) so textures stay visible in both themes, and SVG/CSS tile geometry shares one specification (pattern 4 tile is 8px). Support matrix: Line, Area, Bar, Donut, RadialBar, Funnel, Radar, Scatter, Treemap; Sankey and Gauge rely on color, labels, and the accessible data table.
- Ramps: recalibrate `--shin-chart-seq-1..5` and `--shin-chart-div-1..5` so low steps stay visible on both themes (every seq step ≥1.6:1 vs surface; non-neutral diverging steps ≥3:1), and add `--shin-chart-cell-outline` (≥1.5:1) as the default Heatmap cell/legend stroke.
- Tables: `TableHead`/`TableCell` gain logical `align` (`start|center|end`) and `numeric`; `ColumnDef` gains `numeric` and maps legacy `left`/`right` alignment to logical `start`/`end` for RTL. DataTable selection checkboxes/radios use a 44px coarse-pointer touch target.
- Density: `Table`, `DataTable`, `VirtualList`, `InfiniteList`, `TreeView`, `Command`, `CodeBlock`, `DescriptionList`, and `Timeline` now default to `density="compact"`; pass `density="default"` to keep the previous 40–44px rows/controls.
- Docs & tokens: add `--shin-container-reading` (`max-w-reading`, 608px) and apply a docs reading measure to prose; add typography role aliases `--shin-text-body`, `--shin-text-label`, `--shin-text-caption` (`text-shin-body|label|caption`).
- ScrollArea: remove the fixed surface-colored edge gradients and add progressive scroll-driven edge shadows (`animation-timeline: scroll(self block)`) that use ink `box-shadow` instead of a background mask, with reduced-motion opt-out. Horizontal/both-axis scroll areas keep a stronger visible scrollbar thumb on fine pointers so horizontal overflow has a persistent affordance.

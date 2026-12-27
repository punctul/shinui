---
"@punctul/core": minor
---

Unify chart value formatting with a canonical `formatValue` prop across every chart family.

- Add `formatValue` to line, area, bar, scatter, candlestick, donut, radial bar, gauge, radar, and heatmap charts. It formats numeric values in tooltips, labels, titles, and accessible data-table cells; axis ticks keep using `formatTickX`/`formatTickY`.
- Line, area, and bar charts keep `formatTickY` as a legacy fallback for tooltips and reference labels when `formatValue` is omitted, while `formatValue` takes precedence. Table cells only use the dedicated `formatValue`.
- Remove hardcoded `en-US` grouping defaults from funnel, waterfall, treemap, sankey, and box-plot charts; defaults now render deterministic plain `String(value)` output.

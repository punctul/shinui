---
"@punctul/core": minor
"shinui": patch
---

Improve chart data-table keyboard access and CVD swatch parity.

- `ChartDataTable`: visible tables now render inside a focusable `<section role="region">` with an accessible name and focus ring, so keyboard users can scroll wide tables horizontally (WCAG 2.1.1).
- `ChartLegendItem`/`ChartTooltipItem` accept `shape`, `pattern`, and `dash`; tooltip and legend swatches now mirror the chart's hatch, dashed-line, and marker-shape encodings. Scatter legends use the series marker shape and scatter tooltips include a series swatch.
- Docs: clarify density defaults for compact data components and describe horizontal ScrollArea edge fades.

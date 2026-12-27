---
"@punctul/tokens": minor
"@punctul/core": minor
"shinui": patch
---

Design-system refresh: dual-tone brand, elevation, states, CVD-safe charts, and accessibility tokens.

- Brand: `--shin-primary` moves to the blue-violet brand hue (hover/active darken in light, lighten in dark, with literal `--shin-primary-active`); `--shin-accent` becomes a violet highlight tone. Add `--shin-info` intent with paired foreground; `Alert` and Toast `info` now default to `info`.
- Surfaces & elevation: tinted light canvas (`--shin-bg`), recessed `--shin-surface-secondary`, raised `--shin-surface-elevated`, shared `--shin-surface-hover` / `--shin-surface-selected`, `--shin-selection-bg/fg`, the semantic `--shin-elevation-1..4` ramp (legacy focus/shadow tokens alias it), and `--shin-inverse-surface/fg` used by Tooltip.
- Typography & utilities: `--shin-text-8xl`, `--shin-font-display`, `--shin-icon-xs..xl` (+ `SHIN_ICON_SIZES`), `--shin-radius-xl`, `.shin-numeric`, zero-specificity document baseline in `base.css`, and an 11px floor for ultra chips.
- Focus contract: `--shin-focus-width/offset/color` replace hardcoded `outline: 2px solid` across component CSS.
- Contrast: add `--shin-danger-text`, `--shin-success-text`, and `--shin-warning-mark` (error/status text), migrate raw `color: var(--shin-danger|success)` usages, and extend `check:contrast` to cover them plus brand text on surfaces, active states, inverse, selection, and ring/surface-secondary.
- Charts: new CVD-checked categorical palette independent of intent tokens, auto-contrast rule `L < 0.58`, sequential/diverging ramps (`--shin-chart-seq-*`, `--shin-chart-div-*`), hatch pattern tokens with `ChartLegendItem.pattern`, 11px chart tick labels, and a `chart-palette` unit test enforcing OKLab separation under protan/deutan/tritan simulation.
- Docs: updated token/naming docs, theming guide, Theme Studio (dual-tone brand, full CSS export, primary+accent contrast badges), viewport theme colors, and landing hero/section rhythm polish.

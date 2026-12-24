---
"@punctul/tokens": minor
"@punctul/primitives": minor
"@punctul/core": minor
"shinui": minor
---

Add upstream-requested motion, data, and form APIs:

- Motion: composite `--shin-transition-normal|slow|spatial` tokens, shared `.shin-fade-in`/`.shin-rise-in` entrance utilities, and the pure `prefersReducedMotion()` helper from `@punctul/primitives/motion`; overlay reduced-motion audit and regression tests.
- ToggleGroup: opt-in `indicator="sliding"` active pill (single type; honors reduced motion).
- Command: data-driven `items`, `onSearch` async results with debounce/loading, and virtualized `CommandList`.
- TreeView: opt-in `onMove` drag-reorder/reparent with drop edges, multi-select drag, virtualized support, and Mod+Arrow keyboard moves.
- ColorPicker: opt-in `alpha`/`hexInput` RGBA editing with canonical hex output and exact 8-bit alpha round-trips.
- NumberField: `mixed`/`mixedLabel` multi-select state that never emits on focus/blur alone.

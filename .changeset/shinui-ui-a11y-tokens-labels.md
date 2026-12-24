---
"@punctul/tokens": minor
"@punctul/core": minor
"shinui": patch
---

Improve focus and hover accessibility, token hygiene, and localization defaults:

- Keyboard focus now uses a surface-agnostic `outline` ring instead of a `box-shadow` gap tied to `--shin-bg` (removing `--shin-ring-shadow`), and invalid controls share the same outline treatment.
- Intent and chart hover colors now move away from their paired foreground so hover text contrast stays at WCAG AA; `check:contrast` validates derived hover pairs.
- Add `--shin-disabled-opacity`, `--shin-font-sans`, semantic motion shorthands (`--shin-motion-enter|exit|hover|expand`), and high-contrast / reduced-transparency preference handling.
- Localize Transfer empty states (`emptyLeftLabel`, `emptyRightLabel`) and Command clear-button label (`clearLabel`).
- Remove unused internal exports, dead component CSS custom properties, redundant token fallbacks, and extend CSS hygiene checks.

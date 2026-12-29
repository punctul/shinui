---
"@punctul/core": minor
"@punctul/tokens": minor
"shinui": minor
---

**Breaking:** density tokens used by a single component moved from `@punctul/tokens` to that
component's stylesheet in `@punctul/core`: `--shin-form-gap`, `--shin-tab-*`, `--shin-switch-*`,
`--shin-card-title-font-size`, `--shin-calendar-*`, `--shin-slider-*`, `--shin-dropzone-*`, and
`--shin-timeline-marker-size`. With the component styles loaded, values and overrides behave as
before. Apps that load only `tokens.css`, or read the DTCG export, no longer see these tokens.

**Breaking:** Button's internal `--shin-button-color` custom property is now `--shin-button-bg`.
Button variants and colors share one set of paint rules; rendering is unchanged.

**Upgrading ejected (CLI) projects:** `shinui add --overwrite` and `shinui init --overwrite` replace
`styles/tokens.css`, which every item depends on, with a copy that no longer declares these tokens.
Stylesheets ejected earlier do not declare them either, so re-add `calendar`, `card`, `dropzone`,
`form`, `slider`, `switch`, `tabs`, and `timeline` with `--overwrite` if your project has them.
`--overwrite` replaces local edits, so commit or back up first.

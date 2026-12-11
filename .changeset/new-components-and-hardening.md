---
"@punctul/shared": minor
"@punctul/primitives": minor
"@punctul/core": minor
"shinui": minor
---

Add NumberField, OtpInput, Transfer, TreeSelect, Timeline, SankeyChart, WaterfallChart and BoxPlotChart, plus Card media, action, orientation and footer-alignment slots. Ship the generated CLI registry, docs pages and the consumer agent skill.

Fix Dropzone clicks on nested controls, Select ArrowUp/ArrowDown opening, InfiniteList retry after a failed page, DataTable sticky-column widths, form validation races, Japanese era year formatting, CLI `init` detection for `src/app` projects, and CLI `add` partial writes on unknown names.

CSV exports now write Date cells as local wall-clock time (`YYYY-MM-DDTHH:mm:ss`) instead of a UTC ISO instant; update importers that expected a trailing `Z`.

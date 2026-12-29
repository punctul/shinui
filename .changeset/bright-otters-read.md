---
"@punctul/core": minor
"@punctul/shared": minor
"shinui": minor
---

Text that was fixed in English can now be translated. Defaults are unchanged.

- `DatePicker`, `RangeDatePicker`, `DateTimePicker`: `clearLabel`, `dialogLabel`
- `Combobox`: `removeHint`
- `Transfer`: `selectAllLabel`, `filterLabel`
- `LineChart`, `AreaChart`, `BarChart`: `brushLabels`
- `CandlestickChart`: `labels`
- `ScatterChart`: `sizeLegendLabel`

The default filters of Combobox, Command, and Transfer ignore Latin diacritics, so `da nang` finds
`Đà Nẵng`. The helper behind them is public as `normalizeSearchText` in `@punctul/shared/text`.

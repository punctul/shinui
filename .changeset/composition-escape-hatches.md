---
"@punctul/core": minor
"shinui": patch
---

Add composition escape hatches and remove hardcoded child coupling across components:

- Fix `Pagination.Prev`/`Pagination.Next` silently dropping `children`; add `Step.marker`, `TimelineItem.headerSlot`, and `Stat.Trend` icon override.
- Add composition paths for data-driven widgets: `Transfer.renderItem` and `Transfer.titleAs`.
- Remove `SegmentedControl` in favor of `ToggleGroup`/`RadioGroup`.
- Document composition conventions in `docs/composition.md` and guard against ignored `children` bindings.

---
"@punctul/tokens": patch
"@punctul/shared": minor
"@punctul/primitives": minor
"@punctul/core": minor
"shinui": patch
---

Audit fixes across accessibility, form reliability, overlays, data tables, charts, and CLI setup.

- Accessibility & keyboard: add `isRtlElement` (`@punctul/shared/dom`) and invert horizontal arrow keys in RTL `useRovingFocus`; emit `onFocusedIndexChange` once per keyboard move and when a shrinking list clamps focus; recover typeahead after a non-matching character; keep Combobox/Command keyboard order aligned with dynamic DOM order via `useItemCollection.registerNode`; compose consumer `onKeyDown` on Combobox/Command content, forward `CommandInput` refs, and preserve ref/focus wiring on late-mounting controls and `useFormReset`.
- Forms: `getConstraintErrorMessage` returns an empty message for valid controls; rejecting schemas surface through the normal invalid submit path (`errors._form`).
- Components & charts: fix Calendar navigation/focus, Menubar/overlay focus, RangeSlider, SplitPanes, Tooltip, Tabs, Toaster, NumberField, NativeSelect, Dropzone, Transfer, TreeView, DataTable resizing/expansion/filtering, and chart axes/tooltips/brushes/patterns/outliers/Sankey geometry.
- Shared, tokens & CLI: harden DOM focus/attach/aria/text helpers, ANSI parsing, calendar-system date math, chart algorithms, and Sankey layout; `resolveColor("", fallback)` now honors the fallback (`color || fallback`) instead of returning `undefined`; `shinui init` preserves unknown config fields, resolves nested `src/app/globals.css`, detects existing stylesheet imports reliably, and checks path containment on Windows.
- Docs & tooling: refresh CLI registry, docs content registry, and generated Agent Skill references; expand docs contract/coverage checks and regression tests; fix Visual Baselines PR lookup and enable accessibility/performance specs in PR E2E.

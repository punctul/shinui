# @punctul/shared

## 0.6.0

### Patch Changes

- 29ec423: Fixes from a repository audit.
  
  - Published `.d.ts` files resolve under `moduleResolution: "NodeNext"` (bare `".."` imports).
  - The CLI no longer writes outside the project through a symlinked `lib/shinui` or `shinui.json`.
  - An editable `DatePicker` with invalid text now blocks submission instead of sending the old date.
  - `Form` with `form={useForm()}` runs a native `action` / `formAction` after validation.
  - Clicking a `ComboboxItem` keeps focus in the input.
  - `useFloating` positions overlays whose node changes after hydration.
  - `useLocalStorage` keeps sibling hooks in sync when a write fails.
  - `useVirtualList` updates measured row offsets in O(log n).
  - `useSlidingIndicator` no longer loses its transition when its first frame is cancelled.
  
  **Breaking:** the unused `findFirstInvalidElement` is removed from `@punctul/primitives/form`.

## 0.5.0

### Minor Changes

- 1fe3585: Text that was fixed in English can now be translated. Defaults are unchanged.
  
  - `DatePicker`, `RangeDatePicker`, `DateTimePicker`: `clearLabel`, `dialogLabel`
  - `Combobox`: `removeHint`
  - `Transfer`: `selectAllLabel`, `filterLabel`
  - `LineChart`, `AreaChart`, `BarChart`: `brushLabels`
  - `CandlestickChart`: `labels`
  - `ScatterChart`: `sizeLegendLabel`
  
  The default filters of Combobox, Command, and Transfer ignore Latin diacritics, so `da nang` finds
  `Đà Nẵng`. The helper behind them is public as `normalizeSearchText` in `@punctul/shared/text`.

## 0.4.0

### Minor Changes

- aa3c66b: Add the dual-thumb slider extension and shared primitives:
  
  - `RangeSlider` extension on `@punctul/core/slider`.
  - `useStickToBottom` and `useSelection` (DataTable selection now shares it) in `@punctul/primitives`.
  - `@punctul/shared/ansi` (`parseAnsi`) and `@punctul/shared/diff` (`diffLines`) pure helpers.
- aa3c66b: Audit fixes across accessibility, form reliability, overlays, data tables, charts, and CLI setup.
  
  - Accessibility & keyboard: add `isRtlElement` (`@punctul/shared/dom`) and invert horizontal arrow keys in RTL `useRovingFocus`; emit `onFocusedIndexChange` once per keyboard move and when a shrinking list clamps focus; recover typeahead after a non-matching character; keep Combobox/Command keyboard order aligned with dynamic DOM order via `useItemCollection.registerNode`; compose consumer `onKeyDown` on Combobox/Command content, forward `CommandInput` refs, and preserve ref/focus wiring on late-mounting controls and `useFormReset`.
  - Forms: `getConstraintErrorMessage` returns an empty message for valid controls; rejecting schemas surface through the normal invalid submit path (`errors._form`).
  - Components & charts: fix Calendar navigation/focus, Menubar/overlay focus, RangeSlider, SplitPanes, Tooltip, Tabs, Toaster, NumberField, NativeSelect, Dropzone, Transfer, TreeView, DataTable resizing/expansion/filtering, and chart axes/tooltips/brushes/patterns/outliers/Sankey geometry.
  - Shared, tokens & CLI: harden DOM focus/attach/aria/text helpers, ANSI parsing, calendar-system date math, chart algorithms, and Sankey layout; `resolveColor("", fallback)` now honors the fallback (`color || fallback`) instead of returning `undefined`; `shinui init` preserves unknown config fields, resolves nested `src/app/globals.css`, detects existing stylesheet imports reliably, and checks path containment on Windows.
  - Docs & tooling: refresh CLI registry, docs content registry, and generated Agent Skill references; expand docs contract/coverage checks and regression tests; fix Visual Baselines PR lookup and enable accessibility/performance specs in PR E2E.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- 9f30377: Add NumberField, OtpInput, Transfer, TreeSelect, Timeline, SankeyChart, WaterfallChart and BoxPlotChart, plus Card media, action, orientation and footer-alignment slots. Ship the generated CLI registry, docs pages and the consumer agent skill.
  
  Fix Dropzone clicks on nested controls, Select ArrowUp/ArrowDown opening, InfiniteList retry after a failed page, DataTable sticky-column widths, form validation races, Japanese era year formatting, CLI `init` detection for `src/app` projects, and CLI `add` partial writes on unknown names.
  
  CSV exports now write Date cells as local wall-clock time (`YYYY-MM-DDTHH:mm:ss`) instead of a UTC ISO instant; update importers that expected a trailing `Z`.

## 0.1.0

### Minor Changes

- Add calendar-system resolution, locale week info, and time parsing/formatting helpers for `Calendar`, `TimePicker`, and `DateTimePicker` (`resolveCalendarId`, `getLocaleWeekInfo`, `getCachedDateTimeFormat`, `formatTimeInput`, `formatDateTimeInput`, `parseTimeInput`, `withTime`, `roundTimeToStep`).
- **BREAKING:** `@punctul/shared/style` `cn` is now a `clsx`-only class joiner; `tailwind-merge` was removed. Resolve Tailwind conflicts in the consumer app.
- Architecture refactor: RSC-safe root barrel, real dual ESM/CJS packaging, shared roving/overlay primitives, and full token-first CSS.

  **Breaking**
  - `@punctul/core` root barrel no longer re-exports `cn` (import from `@punctul/shared/style` directly). `ButtonInteractive` and `CopyButton` remain available from the root barrel and their subpaths.
  - Ejected code: `shin-table-expanded-row` class replaced by `[data-state="expanded"]`; `styles/base.css` is now ejected alongside `styles/tokens.css`; moved helpers eject into `@/hooks/shinui/` (`use-roving-registry`, `use-floating`, `use-native-dialog`, `menu-core`) instead of `@/lib/`.
  - `useDataTable({ enableFiltering })` now gates the search filter pipeline (previously accepted but ignored).

  **Fixed**
  - Dual ESM/CJS output is now actually loadable on Node (packages declare `"type": "module"` and emit `.cjs` for `require`).
  - `@punctul/core` root barrel ships as a thin re-export shim, so server components imported from `.` stay 0 KB client JS (per-module RSC boundaries).
  - `useRovingFocus.focusIndex` now focuses the wrapped/clamped target (wrap-around navigation no longer drops DOM focus).
  - `VirtualList` `defaultViewportSize` seeds the virtualizer and no longer leaks to the DOM.
  - CLI ejection: skeleton shimmer keyframes and `--shin-transition-*` tokens now ship with ejected code (keyframes colocated with their components).

  **Added**
  - `@punctul/primitives/overlay` subpath: `useFloating`, `useNativeDialog`, menu core primitives.
  - `getRovingKeyMove`, `useRovingRegistry`, `useRegisterRovingItem` in `@punctul/primitives/a11y`; `useRovingFocus` gains `grid` orientation and `focusMode: "virtual"`.
  - `useDismiss` gains `restoreFocusOnEscape`; `describedBy` helper in `@punctul/shared/dom`.
  - Chart family shares `useSeriesToggle` / `useChartSyncPublisher` and one `DEFAULT_CHART_COLORS` palette.
  - New checks: `check:node-interop`, `check:deps` (circular imports), styles manifest test; bundle budget guard now covers root/CSS entries and flags orphans.

### Patch Changes

- Remove dead exports and route timing defaults through `TIMING`.

  - Removed `ARIA_ROLES` / `AriaRole` and `canUseDOM` — both were unused across the workspace. Use `isBrowser` for SSR-safe environment detection.
  - Added `TIMING.IdleActivityThrottle` (500) and `TIMING.CopyFeedbackTimeout` (2000). `useIdle` and `useClipboard` defaults now reference `TIMING`, and `useScroll` routes its idle timeout through `TIMING.TransitionDefault`.
  - New `@punctul/shared/dom` exports: `resolveEventTarget`, `attachListenerWhenReady`, `observeWhenReady` — moved out of the primitives internals so every overlay domain bundle shares one implementation.
- Add alert-dialog, context-menu, drawer, menubar, scroll-area and tree-view components. Harden virtualization (observer cleanup, late container binding), roving menus (stable id-based order, aria-controls, focus restore), native dialogs (close-event sync, deterministic autofocus, scroll lock), chart interactivity (SVG-scaled coordinates, owner-scoped sync, keyboard brush), and CSV export. Fix CLI cross-component dependency scanning and honor shinui.json aliases on eject. Bundle budgets were deliberately raised for the components that grew (dialog, dropdown-menu, table, chart family, tooltip, context-menu, menubar, date-picker, styles.css) alongside the new accessibility and motion work.

  BREAKING: `@punctul/core/chart` now exports only the chart primitives and interaction engine (~4 KB gzip); import chart components from their own subpaths (`@punctul/core/line-chart`, `@punctul/core/area-chart`, `@punctul/core/sparkline`, …). Client islands moved to their own subpaths so their parents stay pure Server Component bundles: `ButtonInteractive` → `@punctul/core/button/interactive` (the `Button.Interactive` compound property is removed) and `CopyButton` → `@punctul/core/codeblock/copy`.
- Unified Intent Channel color architecture, shared overlay/a11y primitives, motion hooks, and chart accessibility hardening.

  **Breaking**
  - Component `variant` props now describe presentation (`solid | soft | outline | ghost`; Alert uses `soft | solid | outline`) instead of semantic color. Pass the semantic intent through the new `color` prop (e.g. `<Button color="danger">`), which routes through a single global `--shin-c` channel resolved in `tokens.css`. Affects every component that previously accepted `primary | secondary | success | warning | danger | info | destructive` as `variant` (Button, Badge, Alert, …).
  - `@punctul/tokens` `SHIN_COLOR_TOKENS` keys are now kebab-case (`primary-fg`, `surface-secondary`, `fg-muted`, …) to match the CSS custom properties; the previous camelCase keys were removed.
  - Chart stylesheet class names were aligned to the `shin-<component>-<element>` convention (`.shin-bar` → `.shin-bar-chart-bar`, `.shin-donut-circle` → `.shin-donut-chart-circle`, plus the `.shin-radar-*`, `.shin-heatmap-*`, `.shin-scatter-*`, `.shin-treemap-*`, `.shin-candlestick-*`, `.shin-funnel-*` families). Consumers who overrode these classes must update their selectors.

  **Added**
  - `getColorProps` Intent Channel bridge: token intents emit `data-color="<token>"` with zero inline style; custom colors emit `data-color="custom"` + inline `--shin-c`.
  - `@punctul/primitives/motion`: `usePresence`, `useAnimatedList`, `useAnimatedNumber`.
  - `@punctul/primitives/overlay`: shared `useFloatingOverlay` (dismiss + positioning + presence) and `useModalMeta`; `@punctul/primitives/state` `useItemCollection`.
  - Charts: visually hidden accessible data table (`ChartDataTable`), loading/error/empty placeholders, keyboard navigation (Arrow keys, Escape) and per-series entrance animations.
  - Forms: shared, subscription-based error store (per-field re-render).

  **Fixed**
  - `@punctul/tokens` no longer carries a React type dependency: `getColorProps` is generic over the caller's own style type, so the published `.d.ts` references no React types.
  - `useAnimatedList` no longer drops a revived-then-removed entry: each exit cycle carries its own token so a stale exit promise cannot unmount a re-opened entry.
  - `check:color` now flags any per-intent `[data-color="…"]` selector in component CSS (with an explicit `color-contract-allow` opt-out) instead of only `[data-color="primary"]`.
  - `noDescendingSpecificity` re-enabled with all stylesheets reordered; docs content formatted so `bun run lint` is clean; docs/CLI registries regenerated so the CI freshness checks pass.

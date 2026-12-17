# @punctul/core

## 0.3.0

### Minor Changes

- 059eb32: Harmonize component variants, shared field/motion/contrast contracts, and Menubar surface variants:
  
  - **Breaking variant & token cleanups:** Rename `Tabs` and `RadioGroup` (`pill` → `soft`, `bordered` → `outline`), `ToggleGroup` (`pill` → `ghost`), `Card` (`variant="interactive"` → `interactive` boolean), `CodeBlock` (remove `default`, `minimal` → `ghost`), `IconTile` (`plain` → `neutral`), `Nav` (`plain` → `ghost`), `Navbar` (`bare` → `ghost`), and `EmptyState` (`minimal` → `ghost`). Deprecate `Progress variant` in favor of `color`, narrow `ModalProps` to a discriminated union for `variant="drawer"` props, and remove `.shin-density-*` class aliases and unused token aliases.
  - **New component & primitive APIs:** Add `variant` (`surface` | `outline` | `ghost` | `glass`) to `Menubar`, `ShinFieldVariant` (`default` | `filled` | `flush`) to `Select`, `Combobox`, `DatePicker`, `DateTimePicker`, and `OtpInput`, orthogonal `size`/`tone`/`weight` props to `Text`, `FormLabel` `aria-labelledby` wiring and multi-value `readFormValues`, `NumberField` focused controlled sync, Calendar RTL/i18n labels, i18n accessibility labels (`ChartLegend`, `DataTable`, `Progress`, `Transfer`), exported `*RenderProps` trigger types, nested `[data-theme="light"]`/`[data-theme="dark"]` theme subtrees, `renderTrigger`/`Slot` composition hardening, and `useFlipTransition` / `ButtonInteractive` reduced-motion guards.
  - **Quality gates, docs & CLI:** Add `check:contrast` and `check:motion` gates, update docs playgrounds/brand assets/agent skill references, and rebuild the CLI registry.

### Patch Changes

- Updated dependencies [059eb32]
  - @punctul/tokens@0.3.0
  - @punctul/primitives@0.3.0
  - @punctul/shared@0.3.0

## 0.2.0

### Minor Changes

- 9f30377: Add NumberField, OtpInput, Transfer, TreeSelect, Timeline, SankeyChart, WaterfallChart and BoxPlotChart, plus Card media, action, orientation and footer-alignment slots. Ship the generated CLI registry, docs pages and the consumer agent skill.
  
  Fix Dropzone clicks on nested controls, Select ArrowUp/ArrowDown opening, InfiniteList retry after a failed page, DataTable sticky-column widths, form validation races, Japanese era year formatting, CLI `init` detection for `src/app` projects, and CLI `add` partial writes on unknown names.
  
  CSV exports now write Date cells as local wall-clock time (`YYYY-MM-DDTHH:mm:ss`) instead of a UTC ISO instant; update importers that expected a trailing `Z`.

### Patch Changes

- Updated dependencies [9f30377]
  - @punctul/shared@0.2.0
  - @punctul/primitives@0.2.0
  - @punctul/tokens@0.2.0

## 0.1.0

### Minor Changes

- Add `ColorPicker` and `VisuallyHidden` components to `@punctul/core`, add `useFilePicker` hook to `@punctul/primitives/form`, extend `Dropzone` (`clickToBrowse`, drop event in `onDrop`, localized labels) and `Toaster` (`closeLabel`), hide `.shin-floating-surface` until positioned, and sync the `shinui` CLI registry.
- Add `DescriptionList` for semantic key/value metadata, grouped `Combobox` options with `ComboboxGroup`/`ComboboxLabel`/`ComboboxSeparator`, a built-in DataTable column-visibility toolbar with a `toolbarActions` slot, a named `RangeDatePicker` export, and `VirtualListHandle.getRenderedCount()` for virtualization diagnostics.

- Add Calendar caption layouts (`dropdown-months`, `dropdown-years`, `level`) and calendar systems, `TimePicker`, `DateTimePicker`, `IconTile`, and `VirtualListItem`; `VirtualList`/`InfiniteList` gain `density`. `@punctul/shared/date` adds calendar-system resolution, locale week info, and time parsing/formatting helpers.
- Add `fullWidth` to every chart family, share the internal `ChartSurface` across cartesian charts, and add gauge threshold-tick controls.
- Simplify menus and modals: `Dialog`/`Drawer` merge into `Modal`, `AlertDialog` composes it, and dropdown/context/menubar share structural menu classes.
- Unify controls on `Button`, `Pagination`, `NativeSelect`, `Popover`, and `Checkbox`; remove hand-rolled button/pagination skins and the deprecated `ToggleGroup` pill indicator.
- Harden touch/a11y, overlays, charts, DataTable, forms, virtual lists, Select/Combobox performance, and RTL; add `useReducedMotion` and a zero-JS `ScrollProgress` CSS mode.
- Public API additions: `Alert.live`, `StatusIndicator.live`, `DataTable.loading`/`filterLabel`/`labels`, `Dropzone.name`, `Select.name`, `Combobox.name`, `DatePicker.name`, `VirtualList.label`, `VirtualGrid.label`, `Pagination` ultra density and labels, calendar caption/year labels, chart `showDataTable`, `FormErrorSummary`, and chart loading/error/empty slots.
- **BREAKING:** remove `@punctul/core/dialog` and `@punctul/core/drawer` (use `Modal`), the `chart/static` and `table/static` aliases, `ShinColor`, `info`/`destructive` color aliases, `VirtualTable`, and dead public exports. Custom `render` triggers no longer inherit `shin-button`; `ToggleGroup variant="pill"` behaves like `soft`.
- Add alert-dialog, context-menu, drawer, menubar, scroll-area and tree-view components. Harden virtualization (observer cleanup, late container binding), roving menus (stable id-based order, aria-controls, focus restore), native dialogs (close-event sync, deterministic autofocus, scroll lock), chart interactivity (SVG-scaled coordinates, owner-scoped sync, keyboard brush), and CSV export. Fix CLI cross-component dependency scanning and honor shinui.json aliases on eject. Bundle budgets were deliberately raised for the components that grew (dialog, dropdown-menu, table, chart family, tooltip, context-menu, menubar, date-picker, styles.css) alongside the new accessibility and motion work.

  BREAKING: `@punctul/core/chart` now exports only the chart primitives and interaction engine (~4 KB gzip); import chart components from their own subpaths (`@punctul/core/line-chart`, `@punctul/core/area-chart`, `@punctul/core/sparkline`, …). Client islands moved to their own subpaths so their parents stay pure Server Component bundles: `ButtonInteractive` → `@punctul/core/button/interactive` (the `Button.Interactive` compound property is removed) and `CopyButton` → `@punctul/core/codeblock/copy`.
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

- Type the `target` and `rel` anchor props on `Button`. They were already forwarded to the rendered `<a>` when `href` is set; the public `ButtonProps` type now accepts them so external links can be typed without casts.
- Add shaded reference areas to the chart primitives and expand the shared token scale.

  - `ChartReferenceAreas` renders value bands (`axis="y"`) and absolute source-index bands (`axis="x"`), accepts semantic token colors, clamps opacity, and ignores non-finite bounds.
  - `LineChart`, `AreaChart`, and `BarChart` accept `referenceAreas`; BarChart swaps the value/category axes in horizontal layout.
  - `useChartBrush` now supports `orientation: "x" | "y"` for horizontal bar charts, returns `{ x, y, width, height }`, and requires the SVG `height`. Brush domains are absolute source indices; consumers should apply them directly through `xDomain` without adding the visible-window offset again.
  - `@punctul/tokens` adds the semantic container, typography, tracking, weight, radius, shadow, and layer scales used by the docs and component styles.
  - **BREAKING (entry split):** `@punctul/core/chart` is now the server-safe static primitive surface. `ChartTooltip`, `useChartLayout`, `useChartInteraction`, `useChartBrush`, `useChartSyncPublisher`, `useSeriesToggle`, `getSyncPosition`, `publishSyncPosition`, and `useSyncChartIndex` moved to `@punctul/core/chart/interactive`. Update imports accordingly; `@punctul/core/chart/static` remains as a backwards-compatible alias for the static surface.
- Combobox: controlled/open detection, surviving labels, and keyboard-driven active option.

  - New `getOptionLabel(value)` resolves the display label of a pre-selected value even when its `ComboboxItem` has never mounted, so a closed trigger shows the human label instead of the raw value. Registered labels now survive item unmount through a label cache.
  - New `resetSearchOnClose` (default: true) clears the search query when the popup closes, so re-opening never restores a stale filter.
  - Controlled detection became explicit: `value`/`open` presence (`Object.hasOwn`) feeds `isControlled` into `useControllableState`, so mixing controlled and uncontrolled props over the session no longer flips modes unexpectedly.
  - `ComboboxTrigger` forwards `ref` (React 19 plain prop merged via `useMergedRefs`); the input wires `aria-activedescendant` to the highlighted option's id.
  - Styles switch from raw rem/px literals to typography/weight/z-index tokens and the floating panel anchors at 0/0 via the overlay floating engine.
  - Bundle budget: `@punctul/core/combobox` raises 21 → 22 KB gzip to cover the label cache, controlled-detection plumbing, and aria-activedescendant wiring.
- Data Table column resizing: RTL-correct drags, auto-fit double-click, and a controlled widths API.

  - Drag delta flips in `dir="rtl"` so a visually-left drag widens the column; Arrow keys flip the same way (slider-in-RTL semantics). Shift+Arrow now resizes in a coarse 64px step.
  - Double-click on a resize handle auto-fits the column to its widest visible cell (canvas-measured, zero dependencies, clamped by `minWidth`/`maxWidth`). Columns can opt out with `resizeMode: "declared"` to restore the declared width instead. When measurement is impossible (no canvas, virtualized off-window rows), the declared width is restored.
  - New props on `DataTable` / `useDataTable`: `columnWidths`, `defaultColumnWidths`, `onColumnWidthsChange` — the width state is now controllable like every other slice and commits rounded to whole pixels.
  - The invisible pointer grab zone around the 2px handle grew to 16px (WCAG 2.5.8 target size) without changing the visual bar; the table sets `data-resizing` on the wrapper during a drag to keep `cursor: col-resize` and suppress text selection. The highlight is now boundary-only — hovering the header cell body no longer lights the bar; it appears when the pointer enters the grab zone, during a drag, or on keyboard focus.
  - Fixed: unmounting mid-drag no longer leaks the fallback window listeners, and committed widths are always whole pixels (previously fractional, disagreeing with `aria-valuenow`).
  - Bundle budget: `@punctul/core/table/data` raises 18 → 19 KB gzip to cover the RTL delta handling, the canvas auto-fit measurer, and the controlled-widths reconciliation.
- Add an explicit `id` prop to the `Dialog` root. When set, the rendered `<dialog>` uses it instead of the generated `shin-dialog-*` id and every internal `aria-controls` reference follows, so a trigger rendered outside the dialog tree (global navigation buttons) can keep a stable, human-readable target id.
- Add docs-app navigation, color-mode, and layout primitives, dogfooded by the documentation site.

  - `@punctul/primitives/sensors` gains two headless hooks: `useScrollSpy` (IntersectionObserver scroll spy that resolves the active section in document order) and `useColorMode` (persisted light/dark/system choice built on `useLocalStorage` + `useMediaQuery`, plain-string storage so pre-hydration scripts can read it).
  - `@punctul/core/nav` adds `Nav`, `NavLink`, `NavSection`, `NavLabel` (RSC) and a framework-neutral `NavPathProvider` + `NavLinkActive` client entry at `@punctul/core/nav/interactive` (prefix/exact/custom matchers).
  - `@punctul/core/navbar` adds `Navbar` — sticky bar with scroll-hide driven by `useScroll` through a bailout bridge.
  - `@punctul/core/typography` — `Heading` accepts `anchor` to render a hover-to-reveal in-page anchor link (pure RSC, native hash navigation).
  - New RSC-first surface components: `Steps`/`Step` (CSS-counter walkthrough) and `ScrollProgress` (compositor-driven reading bar).
  - New interactive components: `HoverCard`/`HoverCardTrigger`/`HoverCardContent` (rich hover previews), `ToggleGroup`/`ToggleGroupItem` (segmented toggles with roving focus via `useRovingRegistry`), and `SplitPanes` (two-pane resizable split with a WAI-ARIA separator handle).
- Add an explicit `id` prop to the `Drawer` root, mirroring `Dialog`: the rendered `<dialog>` uses it instead of the generated `shin-drawer-*` id and internal `aria-controls` references follow, so triggers rendered outside the drawer tree can keep a stable, human-readable target id.
- Add a server-safe semantic `List` component and split virtualization into its own entrypoint.

  - `@punctul/core/list` now exports `List` / `ListItem` as a pure React Server Component with token-driven markers (`none | disc | decimal`), density, tone, size, and horizontal wrapping. The root keeps `role="list"` when markers are removed for Safari/VoiceOver parity.
  - BREAKING: `VirtualList`, `InfiniteList`, and `VirtualGrid` moved from `@punctul/core/list` to `@punctul/core/virtual-list`. Update imports to `import { VirtualList } from "@punctul/core/virtual-list"`.
  - The docs app now dogfoods `List`/`ListItem` everywhere it previously rendered raw `<ul>`/`<ol>`/`<li>`; `check:dogfood` rejects raw list elements in the app shell.
- Add `pill` and `bordered` segmented variants to `RadioGroup` for compact single-select controls. Both preserve native radio input semantics, keyboard navigation, disabled state, density, and Intent Channel colors while hiding the radio circle in favour of a segmented-control presentation.

  - `pill` uses a Tabs-style sliding indicator that follows the checked option on selection, resize, and orientation changes.
  - `bordered` uses a boxed group with a filled active segment and no indicator.
- **BREAKING:** `NativeSelect` is now served exclusively from `@punctul/core/select/native`; the (client) `@punctul/core/select` barrel no longer re-exports it, so the client entry stays free of the server-safe native wrapper. Update imports that need `NativeSelect` to `@punctul/core/select/native`; `Select` and its compound parts keep importing from `@punctul/core/select`.
- Add a `tone` prop to `TableCell` for secondary and metadata columns.

  `<TableCell tone="muted">` and `<TableCell tone="subtle">` apply the semantic `--shin-fg-muted` / `--shin-fg-subtle` tokens without wrapping cell content in `<Text>` or adding ad-hoc color utilities. The default remains `"default"`, so existing tables are unchanged.
- `Tabs` now resolves the first `TabsTrigger` as the uncontrolled default selection.

  When neither `value` nor `defaultValue` is provided, the root scans its children (including nested groups, excluding `TabsContent`) and selects the first trigger. Previously the group rendered with no active tab, so the selected panel stayed hidden until the consumer passed a value. Controlled usage and an explicit `defaultValue` are unchanged.

### Patch Changes

- Restore rich-toast action accent styling: the Toaster emits `shin-toast-action-button`, so actions on `richColors` toasts use the variant accent instead of the plain solid button treatment.
- Data Table `animateSort` now actually animates on every engine.

  - The FLIP inverse offset moved from the `<tr>` to each row's cells: CSS transforms are not rendered on `display: table-row` boxes in Chromium or WebKit (Firefox was the only engine that honored them), so the row-level transform silently animated nothing there. The glide transition lives on `td`/`th` under the new `[data-animate-sort]` opt-in on the `<table>`, so ordinary tables keep zero animation overhead and the row's existing `background-color` transition is untouched.
  - Only sort/filter changes animate now. Page navigations, data refreshes and row-expansion shifts re-snapshot the baseline offsets silently instead (expansion already glides via its own `grid-template-rows` transition), and a rapid second sort cancels the previous pass's pending release frames so the newest deltas are the only ones in flight.
  - Fixed the real bug that made the animation snap instead of glide: the inverted offsets are now flushed to the style system (`void root.offsetHeight`) before the next-frame release. CSS transitions interpolate from the previous style recalc — without the flush the release compared `none` with `none` and no transition ever started (verified in Chromium and WebKit: rows now glide through ~11 interpolated frames).
- Review hardening for the new navigation, form, table, chart, and overlay work:

  - `HoverCardTrigger` keeps `type="button"` when `render` is an explicit `<button>`, so a preview trigger inside a form no longer submits it.
  - A controlled single `ToggleGroup` now emits `""` through `onValueChange` when the active item is clicked, instead of silently swallowing the clear request.
  - `Navbar` keeps updating `data-scrolled` when `hideOnScroll={false}`; only the hide behavior is disabled.
  - `DataTable` starts a drag-resize from the measured header width for undeclared-width columns and restores the previous inline width on pointercancel, instead of collapsing to the 150px fallback.
  - `useChartBrush` discards a pending keyboard selection when a pointer drag starts, so Enter cannot resurrect the abandoned range.
  - `useDataTable`'s column signature now includes `minWidth`, `maxWidth`, `resizeMode`, `enableSorting`, and `enableResizing`, so resize bounds update when those props change.

- Updated dependencies [00f3c03]
  - @punctul/primitives@0.1.0
  - @punctul/shared@0.1.0
  - @punctul/tokens@0.1.0

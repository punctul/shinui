# shinui

## 0.6.0

### Minor Changes

- 29ec423: `DataTable` and `useDataTable` accept `rowCount` for server-paginated data. When it is set, `data` is
  the current page: the table counts pages from `rowCount` and leaves sorting and filtering to the
  server, while still reporting `onSortChange`, `onFilterChange`, and `onPageChange`.
  
  Also new: `useTableQuery` and the server-safe `@punctul/core/table/query` entry (`parseTableQuery`,
  `serializeTableQuery`) for URL-held table state, and `dataOffset` / `onVisibleRangeChange` for loading
  rows while a virtualized table scrolls.
  
  `DataTable` can group rows with `groupBy`, with per-group totals from `ColumnDef.aggregate`.
  
  New components: `LogViewer` (`@punctul/core/log-viewer`) and the server-rendered `DiffViewer`
  (`@punctul/core/diff-viewer`). `DataTable` also gains `error` / `onRetry` and controllable
  `collapsedGroups`, and a virtualized server-mode table scrolls to the top when sort or search changes.
  
  Fixes: a rejected `Dropzone` drop keeps the attached files; percent `NumberField` steps by one
  point; loading toasts are trimmed last; `useLocalStorage` keeps value identity with inline
  (de)serializers. `VirtualList` accepts `getKey` (`useVirtualList`: `getItemKey`).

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
- 1fe3585: **Breaking:** density tokens used by a single component moved from `@punctul/tokens` to that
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
- 1fe3585: **Breaking:** the deprecated prop aliases are removed. Rename them; behavior is otherwise unchanged.
  
  | Removed | Use instead | Components |
  | :--- | :--- | :--- |
  | `leftSlot` | `startSlot` | Alert, Badge, Button, ButtonInteractive, Input, InputInteractive, SelectItem, TabsTrigger, VirtualListItem, and every DropdownMenu, ContextMenu, and Menubar item |
  | `rightSlot` | `endSlot` | Same as above |
  | `helperText` | `description` | Combobox, Input, InputInteractive, NativeSelect, NumberField, OtpInput, Select, Textarea |
  
  **Breaking:** event handlers you pass to Select, Combobox, DropdownMenu, ContextMenu, Menubar,
  Popover, and Modal triggers, items, and panels now run **before** the built-in behavior, and calling
  `event.preventDefault()` in them cancels it. Some of these handlers previously ran afterwards and
  could not cancel anything. If a handler calls `preventDefault()` for another reason, the menu,
  popup, or selection it sits on no longer reacts to that event.
  
  Select and Combobox popups now share one look: elevation 3, 18rem maximum height, a 4px offset, and
  medium weight for the selected option.
- 1fe3585: **Breaking:** slot class names are now logical. `shin-*-slot-left` / `shin-*-slot-right` are renamed
  to `shin-*-slot-start` / `shin-*-slot-end` on Alert, Badge, Button, Input, menu items
  (DropdownMenu, ContextMenu, Menubar), SelectItem, Tabs, and VirtualListItem. Update any CSS or test
  selector that targets the old names. The matching prop
  aliases are removed in the same release.
  
  Viewport breakpoints in Table, DescriptionList, and Typography now follow the shared
  `39.999rem` / `47.999rem` max-width steps.
  
  The default density values are declared once in `tokens.css`, as `:root, [data-density="default"]`.
  Token values are unchanged.
  
  **Upgrading ejected (CLI) projects:** menu components share `lib/shinui/menu-core.tsx`. Overwriting one of
  `dropdown-menu`, `context-menu`, or `menubar` renames the classes that file renders, so re-add every
  menu component you ejected with `--overwrite` to keep their stylesheets in step.
- 1fe3585: Data fixes in forms and tables.
  
  - `NumberField` shows the runtime locale's decimal separator, so focus + blur no longer turns `1.5`
    into `15`. With `name`, it now submits the raw number through a hidden input, not formatted text.
  - `Form` runs the pressed button's `formAction`, keeps its `name`/`value`, runs actions inside a
    transition (`useActionState`'s `isPending` works) and passes `FormData` as `onSubmit`'s second
    argument. Use it instead of `event.currentTarget`, which is cleared after a `schema` runs.
  - `useForm` passes the schema's output (coercions, defaults, stripped keys) to the valid handler.
  - `required` on `Select`, `Combobox`, `DatePicker` and `DateTimePicker` with a `name` now blocks
    `Form` / `useForm` submission while empty.
  - Controls inside `<fieldset disabled>` are no longer read or validated.
  - `useControllableState` composes same-tick functional updates in controlled mode too.
  - `DataTable` without row ids keeps selection and expansion on the same row after sorting or
    filtering; its search ignores diacritics.
- 1fe3585: **Ejected layout changed:** `shinui add` now writes `table` and `chart` files into `parts/`, `hooks/`,
  and `utils/` subfolders, and `ButtonInteractive` / `InputInteractive` into `interactive/`. Projects that
  ejected these earlier keep their old files, and adding another chart writes new-layout files next to
  them. The two copies of `chart-sync` keep separate stores, so charts sharing a `syncId` stop syncing.
  Re-add every ejected chart and table item with `--overwrite`, then delete the old copies.
  `--overwrite` replaces local edits, so commit or back up first. Package import paths in
  `@punctul/core` are unchanged.
- 1fe3585: `shinui add` is safer in existing projects.
  
  - Follows the `@/*` / `~/*` target in `tsconfig.json` / `jsconfig.json` `paths`, so `src/` layouts work.
  - Never overwrites your `utils` file, even with `--overwrite`; warns if it exports no `cn`.
  - **Ejected layout changed:** shared helpers now go to `lib/shinui/` (next to your utils file), so they
    no longer collide with your own `lib/date.ts`, `lib/dom.ts`, … Components added earlier keep
    importing `lib/`; re-add them with `--overwrite` to move over, then delete the old helpers.

### Patch Changes

- 1fe3585: Fix keyboard and touch problems in option lists and text fields.
  
  - Select and Combobox show a focus ring on the active option, including when it is also selected.
  - Combobox and Command show the active option in Windows High Contrast (forced colors).
  - Combobox opens on the selected option instead of the first one, and ArrowUp on a closed trigger
    opens on the last option.
  - `ComboboxEmpty` is announced to screen readers, and the list no longer has the `listbox` role while
    it is empty.
  - Text inputs are at least 16px on touch devices, so iOS Safari no longer zooms in on focus.

## 0.4.0

### Minor Changes

- aa3c66b: Add Track D ecosystem multipliers and release readiness checks:
  
  - W3C DTCG token export via `createDtcgTokens` in `@punctul/tokens`.
  - Agent Skill evaluation suite (`check:skill:eval`, included in `check:docs`).
  - OKLCH Theme Studio at `/docs/theme-studio` in the docs app.
- 2cb0fa3: Add upstream-requested motion, data, and form APIs:
  
  - Motion: composite `--shin-transition-normal|slow|spatial` tokens, shared `.shin-fade-in`/`.shin-rise-in` entrance utilities, and the pure `prefersReducedMotion()` helper from `@punctul/primitives/motion`; overlay reduced-motion audit and regression tests.
  - ToggleGroup: opt-in `indicator="sliding"` active pill (single type; honors reduced motion).
  - Command: data-driven `items`, `onSearch` async results with debounce/loading, and virtualized `CommandList`.
  - TreeView: opt-in `onMove` drag-reorder/reparent with drop edges, multi-select drag, virtualized support, and Mod+Arrow keyboard moves.
  - ColorPicker: opt-in `alpha`/`hexInput` RGBA editing with canonical hex output and exact 8-bit alpha round-trips.
  - NumberField: `mixed`/`mixedLabel` multi-select state that never emits on focus/blur alone.

### Patch Changes

- aa3c66b: Add server-safe `AlertDialogHeader` and `AlertDialogFooter` slots at `@punctul/core/alert-dialog/slots`, mirroring `@punctul/core/modal/slots`. The `@punctul/core/alert-dialog` entrypoint continues to export both.
- aa3c66b: Improve chart data-table keyboard access and CVD swatch parity.
  
  - `ChartDataTable`: visible tables now render inside a focusable `<section role="region">` with an accessible name and focus ring, so keyboard users can scroll wide tables horizontally (WCAG 2.1.1).
  - `ChartLegendItem`/`ChartTooltipItem` accept `shape`, `pattern`, and `dash`; tooltip and legend swatches now mirror the chart's hatch, dashed-line, and marker-shape encodings. Scatter legends use the series marker shape and scatter tooltips include a series swatch.
  - Docs: clarify density defaults for compact data components and describe horizontal ScrollArea edge fades.
- aa3c66b: Align chart pattern geometry, expose visible data tables consistently, and add horizontal scroll affordances.
  
  - Charts: `showDataTable` is now available on `ScatterChart`, `DonutChart`, `RadialBarChart`, `FunnelChart`, `RadarChart`, `TreemapChart`, `HeatmapChart`, `GaugeChart`, and `CandlestickChart` (default `false`). Visible tables render in a horizontally scrollable wrapper so wide datasets never widen the page on small screens.
  - Charts: `SankeyChartNode.pattern` adds CVD hatch overlays on Sankey node bars; links continue to rely on color, labels, and the accessible flow table.
  - Pattern geometry: diagonal hatch overlays now use true perpendicular spacing matching CSS legend gradients and SVG tiles (patterns 1–2 at 7px with 2px strokes, pattern 3 at 8px with 1.5px strokes, pattern 4 on an 8px dot grid).
  - ScrollArea: horizontal and two-axis scroll areas add a scroll-driven inline edge fade affordance for touch/coarse pointers, honoring `prefers-reduced-motion` while keeping the transparent surface contract.
  - Docs: default compact density lists and Theme Studio export notes updated; chart playgrounds include the new visible data-table controls and Sankey node patterns.
- aa3c66b: Harden and align UI behavior across existing controls:
  
  - Reuse the shared `.shin-touch-target` utility for compact remove/copy/dismiss controls and `useFormReset` in form controls that reset on native form reset.
  - Forward optional `variant`/`density` from `CopyButton`, migrate legacy `--shin-shadow-*` usages to `--shin-elevation-*`, and align `Timeline` info status with `--shin-info`.
- aa3c66b: Add composition escape hatches and remove hardcoded child coupling across components:
  
  - Fix `Pagination.Prev`/`Pagination.Next` silently dropping `children`; add `Step.marker`, `TimelineItem.headerSlot`, and `Stat.Trend` icon override.
  - Add composition paths for data-driven widgets: `Transfer.renderItem` and `Transfer.titleAs`.
  - Remove `SegmentedControl` in favor of `ToggleGroup`/`RadioGroup`.
  - Document composition conventions in `docs/composition.md` and guard against ignored `children` bindings.
- aa3c66b: Improve data visualization encodings, table semantics, reading measure, and scroll affordances.
  
  - Charts: `ChartSeries.dash`/`pattern`, `DonutSegment.pattern`, `TreemapDataItem.pattern`, `RadialBarItem.pattern`, `FunnelStage.pattern`, `RadarSeries.dash`/`pattern` (also top-level `RadarChart dash`/`pattern`), and `ScatterSeries.shape`/`pattern` (plus top-level `ScatterChart shape`/`pattern`) add non-color encodings (stroke dashes, SVG hatch/dot textures, marker shapes); legend swatches mirror `pattern`/`dash`. Pattern ink is now adaptive to fill lightness (`--shin-chart-pattern-ink-adaptive`, white on dark fills / black on light fills at 45% alpha) so textures stay visible in both themes, and SVG/CSS tile geometry shares one specification (pattern 4 tile is 8px). Support matrix: Line, Area, Bar, Donut, RadialBar, Funnel, Radar, Scatter, Treemap; Sankey and Gauge rely on color, labels, and the accessible data table.
  - Ramps: recalibrate `--shin-chart-seq-1..5` and `--shin-chart-div-1..5` so low steps stay visible on both themes (every seq step ≥1.6:1 vs surface; non-neutral diverging steps ≥3:1), and add `--shin-chart-cell-outline` (≥1.5:1) as the default Heatmap cell/legend stroke.
  - Tables: `TableHead`/`TableCell` gain logical `align` (`start|center|end`) and `numeric`; `ColumnDef` gains `numeric` and maps legacy `left`/`right` alignment to logical `start`/`end` for RTL. DataTable selection checkboxes/radios use a 44px coarse-pointer touch target.
  - Density: `Table`, `DataTable`, `VirtualList`, `InfiniteList`, `TreeView`, `Command`, `CodeBlock`, `DescriptionList`, and `Timeline` now default to `density="compact"`; pass `density="default"` to keep the previous 40–44px rows/controls.
  - Docs & tokens: add `--shin-container-reading` (`max-w-reading`, 608px) and apply a docs reading measure to prose; add typography role aliases `--shin-text-body`, `--shin-text-label`, `--shin-text-caption` (`text-shin-body|label|caption`).
  - ScrollArea: remove the fixed surface-colored edge gradients and add progressive scroll-driven edge shadows (`animation-timeline: scroll(self block)`) that use ink `box-shadow` instead of a background mask, with reduced-motion opt-out. Horizontal/both-axis scroll areas keep a stronger visible scrollbar thumb on fine pointers so horizontal overflow has a persistent affordance.
- aa3c66b: Design-system refresh: dual-tone brand, elevation, states, CVD-safe charts, and accessibility tokens.
  
  - Brand: `--shin-primary` moves to the blue-violet brand hue (hover/active darken in light, lighten in dark, with literal `--shin-primary-active`); `--shin-accent` becomes a violet highlight tone. Add `--shin-info` intent with paired foreground; `Alert` and Toast `info` now default to `info`.
  - Surfaces & elevation: tinted light canvas (`--shin-bg`), recessed `--shin-surface-secondary`, raised `--shin-surface-elevated`, shared `--shin-surface-hover` / `--shin-surface-selected`, `--shin-selection-bg/fg`, the semantic `--shin-elevation-1..4` ramp (legacy focus/shadow tokens alias it), and `--shin-inverse-surface/fg` used by Tooltip.
  - Typography & utilities: `--shin-text-8xl`, `--shin-font-display`, `--shin-icon-xs..xl` (+ `SHIN_ICON_SIZES`), `--shin-radius-xl`, `.shin-numeric`, zero-specificity document baseline in `base.css`, and an 11px floor for ultra chips.
  - Focus contract: `--shin-focus-width/offset/color` replace hardcoded `outline: 2px solid` across component CSS.
  - Contrast: add `--shin-danger-text`, `--shin-success-text`, and `--shin-warning-mark` (error/status text), migrate raw `color: var(--shin-danger|success)` usages, and extend `check:contrast` to cover them plus brand text on surfaces, active states, inverse, selection, and ring/surface-secondary.
  - Charts: new CVD-checked categorical palette independent of intent tokens, auto-contrast rule `L < 0.58`, sequential/diverging ramps (`--shin-chart-seq-*`, `--shin-chart-div-*`), hatch pattern tokens with `ChartLegendItem.pattern`, 11px chart tick labels, and a `chart-palette` unit test enforcing OKLab separation under protan/deutan/tritan simulation.
  - Docs: updated token/naming docs, theming guide, Theme Studio (dual-tone brand, full CSS export, primary+accent contrast badges), viewport theme colors, and landing hero/section rhythm polish.
- aa3c66b: Add the dual-thumb slider extension and shared primitives:
  
  - `RangeSlider` extension on `@punctul/core/slider`.
  - `useStickToBottom` and `useSelection` (DataTable selection now shares it) in `@punctul/primitives`.
  - `@punctul/shared/ansi` (`parseAnsi`) and `@punctul/shared/diff` (`diffLines`) pure helpers.
- aa3c66b: Remove thin preset components in favor of composition:
  
  - `Banner` / `BannerDismiss` — use `Alert` with `AlertTitle`/`AlertDescription` and `Button`.
  - `SplitButton` — compose `Button` + `DropdownMenu`.
  - `TimePicker` — use `Input type="time"`.
  - `TreeSelect` — flatten into `NativeSelect` or use `TreeView`/`Combobox`.
  - `ReasoningPanel` / `ReasoningPanelInteractive` — compose native `<details>` + `StatusIndicator` or use `Accordion`.
  - `Prose` is removed from `@punctul/core/typography`; compose typography primitives directly.
- aa3c66b: Audit fixes across accessibility, form reliability, overlays, data tables, charts, and CLI setup.
  
  - Accessibility & keyboard: add `isRtlElement` (`@punctul/shared/dom`) and invert horizontal arrow keys in RTL `useRovingFocus`; emit `onFocusedIndexChange` once per keyboard move and when a shrinking list clamps focus; recover typeahead after a non-matching character; keep Combobox/Command keyboard order aligned with dynamic DOM order via `useItemCollection.registerNode`; compose consumer `onKeyDown` on Combobox/Command content, forward `CommandInput` refs, and preserve ref/focus wiring on late-mounting controls and `useFormReset`.
  - Forms: `getConstraintErrorMessage` returns an empty message for valid controls; rejecting schemas surface through the normal invalid submit path (`errors._form`).
  - Components & charts: fix Calendar navigation/focus, Menubar/overlay focus, RangeSlider, SplitPanes, Tooltip, Tabs, Toaster, NumberField, NativeSelect, Dropzone, Transfer, TreeView, DataTable resizing/expansion/filtering, and chart axes/tooltips/brushes/patterns/outliers/Sankey geometry.
  - Shared, tokens & CLI: harden DOM focus/attach/aria/text helpers, ANSI parsing, calendar-system date math, chart algorithms, and Sankey layout; `resolveColor("", fallback)` now honors the fallback (`color || fallback`) instead of returning `undefined`; `shinui init` preserves unknown config fields, resolves nested `src/app/globals.css`, detects existing stylesheet imports reliably, and checks path containment on Windows.
  - Docs & tooling: refresh CLI registry, docs content registry, and generated Agent Skill references; expand docs contract/coverage checks and regression tests; fix Visual Baselines PR lookup and enable accessibility/performance specs in PR E2E.
- aa3c66b: Consolidate shared UI primitives and finish RSC splits:
  
  - Add internal `utils/icons.tsx` glyphs and reuse them across chevrons, remove/copy controls, and `CopyButton`.
  - Add `density` support to `Popover`, `DropdownMenu`, `ContextMenu`, `Menubar`, `Modal`, and `TreeView`.
  - Refresh CLI registry, docs content registry, and generated agent skill references.
- 2cb0fa3: Improve focus and hover accessibility, token hygiene, and localization defaults:
  
  - Keyboard focus now uses a surface-agnostic `outline` ring instead of a `box-shadow` gap tied to `--shin-bg` (removing `--shin-ring-shadow`), and invalid controls share the same outline treatment.
  - Intent and chart hover colors now move away from their paired foreground so hover text contrast stays at WCAG AA; `check:contrast` validates derived hover pairs.
  - Add `--shin-disabled-opacity`, `--shin-font-sans`, semantic motion shorthands (`--shin-motion-enter|exit|hover|expand`), and high-contrast / reduced-transparency preference handling.
  - Localize Transfer empty states (`emptyLeftLabel`, `emptyRightLabel`) and Command clear-button label (`clearLabel`).
  - Remove unused internal exports, dead component CSS custom properties, redundant token fallbacks, and extend CSS hygiene checks.
- aa3c66b: Add logical inline slot aliases and an opt-in interactive input client entry:
  
  - `startSlot` and `endSlot` are now accepted alongside the deprecated `leftSlot`/`rightSlot` aliases on `Button`, `ButtonInteractive`, `Input`, `VirtualListItem`, `Badge`, `Alert`, `SelectItem`, `TabsTrigger`, and the shared menu items used by `DropdownMenu`, `ContextMenu`, and `Menubar`. Logical props take precedence when both are provided; slot markup and CSS classes are unchanged.
  - Add `@punctul/core/input/interactive` exporting `InputInteractive`: a client wrapper over the server-safe `Input` with optional `clearable`/`clearLabel`/`onClear` and `revealPassword`/`showPasswordLabel`/`hidePasswordLabel` support. Uncontrolled values clear internally and restore `defaultValue` on native form reset; controlled clearing delegates to `onClear` without faking a change. The base `@punctul/core/input` entry remains a pure Server Component.
  - Rebuild the CLI registry so ejected components include the new input interactive entry and alias changes.
- aa3c66b: Improve UX, behavior, and accessibility across controls:
  
  - RangeSlider: fieldset group labelling, shared prop forwarding, optional `showValueTooltip`, and independently labelled thumbs with active-thumb tooltips.
  - Replace overlapping coarse-pointer pseudo targets on dense inline controls with real minimum hit areas; update ThemeStudio to numeric columns.
  - Refresh component docs, playgrounds, and skills.

## 0.3.0

### Minor Changes

- 059eb32: Harmonize component variants, shared field/motion/contrast contracts, and Menubar surface variants:
  
  - **Breaking variant & token cleanups:** Rename `Tabs` and `RadioGroup` (`pill` → `soft`, `bordered` → `outline`), `ToggleGroup` (`pill` → `ghost`), `Card` (`variant="interactive"` → `interactive` boolean), `CodeBlock` (remove `default`, `minimal` → `ghost`), `IconTile` (`plain` → `neutral`), `Nav` (`plain` → `ghost`), `Navbar` (`bare` → `ghost`), and `EmptyState` (`minimal` → `ghost`). Deprecate `Progress variant` in favor of `color`, narrow `ModalProps` to a discriminated union for `variant="drawer"` props, and remove `.shin-density-*` class aliases and unused token aliases.
  - **New component & primitive APIs:** Add `variant` (`surface` | `outline` | `ghost` | `glass`) to `Menubar`, `ShinFieldVariant` (`default` | `filled` | `flush`) to `Select`, `Combobox`, `DatePicker`, `DateTimePicker`, and `OtpInput`, orthogonal `size`/`tone`/`weight` props to `Text`, `FormLabel` `aria-labelledby` wiring and multi-value `readFormValues`, `NumberField` focused controlled sync, Calendar RTL/i18n labels, i18n accessibility labels (`ChartLegend`, `DataTable`, `Progress`, `Transfer`), exported `*RenderProps` trigger types, nested `[data-theme="light"]`/`[data-theme="dark"]` theme subtrees, `renderTrigger`/`Slot` composition hardening, and `useFlipTransition` / `ButtonInteractive` reduced-motion guards.
  - **Quality gates, docs & CLI:** Add `check:contrast` and `check:motion` gates, update docs playgrounds/brand assets/agent skill references, and rebuild the CLI registry.

## 0.2.0

### Minor Changes

- 9f30377: Add NumberField, OtpInput, Transfer, TreeSelect, Timeline, SankeyChart, WaterfallChart and BoxPlotChart, plus Card media, action, orientation and footer-alignment slots. Ship the generated CLI registry, docs pages and the consumer agent skill.
  
  Fix Dropzone clicks on nested controls, Select ArrowUp/ArrowDown opening, InfiniteList retry after a failed page, DataTable sticky-column widths, form validation races, Japanese era year formatting, CLI `init` detection for `src/app` projects, and CLI `add` partial writes on unknown names.
  
  CSV exports now write Date cells as local wall-clock time (`YYYY-MM-DDTHH:mm:ss`) instead of a UTC ISO instant; update importers that expected a trailing `Z`.

## 0.1.0

### Minor Changes

- Add `ColorPicker` and `VisuallyHidden` components to `@punctul/core`, add `useFilePicker` hook to `@punctul/primitives/form`, extend `Dropzone` (`clickToBrowse`, drop event in `onDrop`, localized labels) and `Toaster` (`closeLabel`), hide `.shin-floating-surface` until positioned, and sync the `shinui` CLI registry.
- Add `DescriptionList` for semantic key/value metadata, grouped `Combobox` options with `ComboboxGroup`/`ComboboxLabel`/`ComboboxSeparator`, a built-in DataTable column-visibility toolbar with a `toolbarActions` slot, a named `RangeDatePicker` export, and `VirtualListHandle.getRenderedCount()` for virtualization diagnostics.

- Eject the new `Modal`, `TimePicker`, `DateTimePicker`, `IconTile`, and `VirtualListItem` entries; expose chart `fullWidth`, gauge threshold-tick props, and updated calendar/date APIs.
- Update the registry for the `@punctul/*` scope, the new subpaths, per-component CSS, and the simplified menu/modal surfaces.
- **BREAKING:** ejected imports now use `@punctul/*`; the `@punctul/core/dialog`/`drawer` entries and low-usage hooks/aliases were removed.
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

- Add a server-safe semantic `List` component and split virtualization into its own entrypoint.

  - `@punctul/core/list` now exports `List` / `ListItem` as a pure React Server Component with token-driven markers (`none | disc | decimal`), density, tone, size, and horizontal wrapping. The root keeps `role="list"` when markers are removed for Safari/VoiceOver parity.
  - BREAKING: `VirtualList`, `InfiniteList`, and `VirtualGrid` moved from `@punctul/core/list` to `@punctul/core/virtual-list`. Update imports to `import { VirtualList } from "@punctul/core/virtual-list"`.
  - The docs app now dogfoods `List`/`ListItem` everywhere it previously rendered raw `<ul>`/`<ol>`/`<li>`; `check:dogfood` rejects raw list elements in the app shell.
- Add a `tone` prop to `TableCell` for secondary and metadata columns.

  `<TableCell tone="muted">` and `<TableCell tone="subtle">` apply the semantic `--shin-fg-muted` / `--shin-fg-subtle` tokens without wrapping cell content in `<Text>` or adding ad-hoc color utilities. The default remains `"default"`, so existing tables are unchanged.

### Patch Changes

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

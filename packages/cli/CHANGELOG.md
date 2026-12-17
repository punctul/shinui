# shinui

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

# @punctul/primitives

## 0.6.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [29ec423]
  - @punctul/shared@0.6.0

## 0.5.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [1fe3585]
  - @punctul/shared@0.5.0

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
- 2cb0fa3: Add upstream-requested motion, data, and form APIs:
  
  - Motion: composite `--shin-transition-normal|slow|spatial` tokens, shared `.shin-fade-in`/`.shin-rise-in` entrance utilities, and the pure `prefersReducedMotion()` helper from `@punctul/primitives/motion`; overlay reduced-motion audit and regression tests.
  - ToggleGroup: opt-in `indicator="sliding"` active pill (single type; honors reduced motion).
  - Command: data-driven `items`, `onSearch` async results with debounce/loading, and virtualized `CommandList`.
  - TreeView: opt-in `onMove` drag-reorder/reparent with drop edges, multi-select drag, virtualized support, and Mod+Arrow keyboard moves.
  - ColorPicker: opt-in `alpha`/`hexInput` RGBA editing with canonical hex output and exact 8-bit alpha round-trips.
  - NumberField: `mixed`/`mixedLabel` multi-select state that never emits on focus/blur alone.

### Patch Changes

- Updated dependencies [aa3c66b]
- Updated dependencies [aa3c66b]
  - @punctul/shared@0.4.0

## 0.3.0

### Minor Changes

- 059eb32: Harmonize component variants, shared field/motion/contrast contracts, and Menubar surface variants:
  
  - **Breaking variant & token cleanups:** Rename `Tabs` and `RadioGroup` (`pill` → `soft`, `bordered` → `outline`), `ToggleGroup` (`pill` → `ghost`), `Card` (`variant="interactive"` → `interactive` boolean), `CodeBlock` (remove `default`, `minimal` → `ghost`), `IconTile` (`plain` → `neutral`), `Nav` (`plain` → `ghost`), `Navbar` (`bare` → `ghost`), and `EmptyState` (`minimal` → `ghost`). Deprecate `Progress variant` in favor of `color`, narrow `ModalProps` to a discriminated union for `variant="drawer"` props, and remove `.shin-density-*` class aliases and unused token aliases.
  - **New component & primitive APIs:** Add `variant` (`surface` | `outline` | `ghost` | `glass`) to `Menubar`, `ShinFieldVariant` (`default` | `filled` | `flush`) to `Select`, `Combobox`, `DatePicker`, `DateTimePicker`, and `OtpInput`, orthogonal `size`/`tone`/`weight` props to `Text`, `FormLabel` `aria-labelledby` wiring and multi-value `readFormValues`, `NumberField` focused controlled sync, Calendar RTL/i18n labels, i18n accessibility labels (`ChartLegend`, `DataTable`, `Progress`, `Transfer`), exported `*RenderProps` trigger types, nested `[data-theme="light"]`/`[data-theme="dark"]` theme subtrees, `renderTrigger`/`Slot` composition hardening, and `useFlipTransition` / `ButtonInteractive` reduced-motion guards.
  - **Quality gates, docs & CLI:** Add `check:contrast` and `check:motion` gates, update docs playgrounds/brand assets/agent skill references, and rebuild the CLI registry.

### Patch Changes

- @punctul/shared@0.3.0

## 0.2.0

### Minor Changes

- 9f30377: Add NumberField, OtpInput, Transfer, TreeSelect, Timeline, SankeyChart, WaterfallChart and BoxPlotChart, plus Card media, action, orientation and footer-alignment slots. Ship the generated CLI registry, docs pages and the consumer agent skill.
  
  Fix Dropzone clicks on nested controls, Select ArrowUp/ArrowDown opening, InfiniteList retry after a failed page, DataTable sticky-column widths, form validation races, Japanese era year formatting, CLI `init` detection for `src/app` projects, and CLI `add` partial writes on unknown names.
  
  CSV exports now write Date cells as local wall-clock time (`YYYY-MM-DDTHH:mm:ss`) instead of a UTC ISO instant; update importers that expected a trailing `Z`.

### Patch Changes

- Updated dependencies [9f30377]
  - @punctul/shared@0.2.0

## 0.1.0

### Minor Changes

- Add `ColorPicker` and `VisuallyHidden` components to `@punctul/core`, add `useFilePicker` hook to `@punctul/primitives/form`, extend `Dropzone` (`clickToBrowse`, drop event in `onDrop`, localized labels) and `Toaster` (`closeLabel`), hide `.shin-floating-surface` until positioned, and sync the `shinui` CLI registry.

- Add `useReducedMotion` and motion/sensor hardening; stabilize overlay focus restoration, roving menus, native dialog synchronization, and virtualization.
- **BREAKING:** remove `useCounter`, `usePrevious`, `useSet`, `useThrottle`/`useThrottledCallback`, `useIdle`, `useMutationObserver`, `useOnlineStatus`, `useWindowSize`, `useEventListener`, `useFocusTrap`, `useSessionStorage`, `useViewTransition`, and the undocumented `isInsidePortalledOverlay` helper. Use native APIs or `Modal`.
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

- Add docs-app navigation, color-mode, and layout primitives, dogfooded by the documentation site.

  - `@punctul/primitives/sensors` gains two headless hooks: `useScrollSpy` (IntersectionObserver scroll spy that resolves the active section in document order) and `useColorMode` (persisted light/dark/system choice built on `useLocalStorage` + `useMediaQuery`, plain-string storage so pre-hydration scripts can read it).
  - `@punctul/core/nav` adds `Nav`, `NavLink`, `NavSection`, `NavLabel` (RSC) and a framework-neutral `NavPathProvider` + `NavLinkActive` client entry at `@punctul/core/nav/interactive` (prefix/exact/custom matchers).
  - `@punctul/core/navbar` adds `Navbar` — sticky bar with scroll-hide driven by `useScroll` through a bailout bridge.
  - `@punctul/core/typography` — `Heading` accepts `anchor` to render a hover-to-reveal in-page anchor link (pure RSC, native hash navigation).
  - New RSC-first surface components: `Steps`/`Step` (CSS-counter walkthrough) and `ScrollProgress` (compositor-driven reading bar).
  - New interactive components: `HoverCard`/`HoverCardTrigger`/`HoverCardContent` (rich hover previews), `ToggleGroup`/`ToggleGroupItem` (segmented toggles with roving focus via `useRovingRegistry`), and `SplitPanes` (two-pane resizable split with a WAI-ARIA separator handle).
- Consolidate the overlay internals and surface the new performance/motion primitives.

  - The shared menu item engine (`MenuCoreProvider`, `MenuItemBase`, `useMenuRoving`) is removed from `@punctul/primitives/overlay`. It is an internal view concern of the styled menus and now lives inside `@punctul/core` (bundled into `dropdown-menu`, `menubar`, `context-menu`; ejected separately through `shinui add menu-core`). Drop `@punctul/` imports of these names — component APIs are unchanged.
  - Removed internal modules `overlay-stack`, `wait-for-exit`, and `attach-target`; the light-dismiss registry moved into `use-dismiss.ts` and the DOM-attach helpers into `@punctul/shared/dom`.
  - New hooks: `useFlipTransition` (`motion`), `useSlidingIndicator` (`performance`), and `useMounted` (`sensors`).
  - `useFlipTransition` flushes the inverted transform to the style system before its next-frame release (`void element.offsetHeight`): CSS transitions interpolate from the previous style recalc, so without the flush nothing animates and elements snap.
  - `useForm` reports `isValid: boolean | undefined` — `undefined` until the first submit validation runs, and `reset()` discards in-flight submissions instead of settling them.
- Add a `columns` option to `useRovingRegistry` so `"grid"` orientation forwards the row stride to `useRovingFocus` for ArrowUp/ArrowDown navigation.

### Patch Changes

- Review hardening for the new overlay, motion, sensor, and form work:

  - `useDismiss` now calls `preventDefault()` on the Escape it handles, so a light-dismiss overlay inside a native `<dialog>` does not also trigger the dialog's `cancel` event.
  - `useScrollSpy` accepts an `updateKey` (the docs TOC passes the pathname) and re-observes replacement section elements even when the id list is unchanged.
  - `useAnimatedList` keeps an exiting entry in its original slot instead of appending it, so toast stacks do not jump while fading out.
  - `useForm.reset()` invalidates in-flight per-field validation, and a reset-invalidated submit no longer clears the submitting state of a newer submission.
  - `useFlipTransition` cancels a previous release frame per element, so two reorders in the same frame cannot snap the newer one.
  - `useSlidingIndicator` re-measures when `enabled` changes.

- Updated dependencies [00f3c03]
  - @punctul/shared@0.1.0

# Optimization & Hardening Report: Correctness, A11y, Performance, Bundle

> **Type:** Report · **Status:** Frozen
> **Snapshot:** v0.1.0-beta (2026-10-01) · **Commit:** 99e94df
> **Owner:** @shinui/maintainers · **Last reviewed:** 2026-10-21
> **Applies to:** v0.1.x
> **Scope:** `packages/primitives`, `packages/shared`, `packages/core`, `packages/cli`, test harness
> **Normative rules:** [Architecture](../architecture.md) · [Review Gates](../review-gates.md) · [Agent Rules Index](../agent-rules.md)

> **Historical snapshot.** Verification numbers and commands below are from the 2026-10-01
> baseline. `check:budget` and `bundle-budget.json` were removed after this report; current
> gates are listed in [Review Gates](../review-gates.md). Do not update historical results.

**Verification at snapshot:** `bun test` **595 pass / 0 fail** · `tsc -b` clean · `build` clean · all `check:*` gates pass · Biome clean.

This document consolidates every improvement landed during the hardening effort, grouped by concern. It is a change log and rationale reference; it does **not** replace the normative rules in
[Architecture](../architecture.md) or [Review Gates](../review-gates.md).

---

## 1. Summary

| Area | Highlights |
| :--- | :--- |
| **Correctness** | Stale-closure/functional-update fixes, late-mount listener binding, form reset/dirty + registry leaks, overlay nesting by registration order, React 19 ref cleanup. |
| **Accessibility** | Chart data tables for every chart, combobox single-role, ContextMenu keyboard entry, DatePicker calendar focus, typeahead, toast alert roles, DataTable live region, group labelling, reduced-motion. |
| **Performance** | `Intl.Collator` sorting, memoized table rows, shared `ResizeObserver` + rAF-batched measurement, `content-visibility` opt-in, O(1) index maps. |
| **Bundle & Architecture** | `useFloatingOverlay` (6 overlays), `renderTrigger` (10 triggers), `useModalMeta` (Dialog/Drawer), `useItemCollection` (Combobox/Command), direct chart imports, RSC boundary cleanup, deduped ref merging. |
| **Tooling** | Deterministic test harness (element-aware `ResizeObserver`, timestamped rAF), 40+ new tests, CLI registry/ejection support for new modules. |

---

## 2. Correctness & Bug Fixes

### 2.1 Hooks & primitives

| Fix | File | Detail |
| :--- | :--- | :--- |
| Functional updates composed against the latest snapshot | `primitives/src/sensors/use-local-storage.ts`, `use-session-storage.ts` | `setValue(fn)` resolves against `getSnapshot()` (not the render-captured value); `cacheRef` kept in sync; `localStorage.clear()` handled. |
| Late-mount nodes attach correctly | `primitives/src/performance/use-hover.ts` | Now returns a **callback ref** (a `RefObject` silently missed conditionally-rendered/portalled nodes) with a React 19 cleanup. |
| Element-scoped scroll, not window fallback | `primitives/src/sensors/use-scroll.ts` | Uses `attachListenerWhenReady`; binds the element when it mounts instead of permanently falling back to `window`. |
| Shared math instead of local clamp | `primitives/src/state/use-counter.ts` | Uses `clamp` from `@shinui/shared/math`; `reset` reads an initial-only ref; stable actions. |
| Stable actions | `primitives/src/state/use-set.ts` | `has`/`reset` are ref-backed → the actions object identity never churns; `reset()` restores the **initial** values (consistent with `useCounter`). |
| Roving tab stop survives a shrinking list | `primitives/src/a11y/use-roving-focus.ts` | Prunes cached props/elements **and clamps `focusedIndex`** when `itemCount` shrinks (previously no item got `tabIndex=0`). |
| Observer not recreated every render | `primitives/src/performance/use-mutation-observer.ts` | Default options hoisted to a module constant so the effect dep never changes identity. |
| Observer option identity | `primitives/src/performance/use-event-listener.ts`, `sensors/use-idle.ts`, `performance/use-intersection-observer.ts` | Options/arrays normalized to a primitive key (or read via a ref) so inline literals do not detach/re-attach. |
| Accurate bounds | `primitives/src/performance/use-measure.ts` | Size from `contentRect`; `top/left/right/bottom` from `getBoundingClientRect` (previously always `0`). |
| Late-mount focus trap & native dialog | `primitives/src/a11y/use-focus-trap.ts`, `overlay/use-native-dialog.ts` | Wait for the node to mount via `observeWhenReady` before trapping / `showModal()`. |
| Nested overlay Escape | `primitives/src/a11y/overlay-stack.ts` | Nesting is decided by **registration order**, not DOM containment — portalled children no longer cause the parent and child to close on a single Escape. |
| Ref merging deduplicated | `primitives/src/performance/use-merged-refs.ts` | Stable-identity wrapper delegates to `@shinui/shared/dom` `mergeRefs`; React 19 cleanup semantics live in one place. |
| React 19 ref cleanup | `shared/src/dom/refs.ts` | `mergeRefs` forwards child cleanups and resets legacy refs to `null` correctly. |

### 2.2 Overlays

- **ContextMenu** re-anchors when re-invoked while already open (position key bump) so a second right-click moves the menu instead of no-op.
- **Menubar** enforces single-open (APG): opening one menu closes the others.
- **Dialog/Drawer** only emit `aria-describedby` when a description is actually rendered (no dangling IDREF).
- **DatePicker** content is portalled; single/range share one popup hook.

### 2.3 Form

- **`reset()` no longer marks fields dirty** — `applyDomValue` writes the DOM without touching dirty state (`form/use-form.ts`).
- **Unmounted fields are removed** from the registry (previously grew unbounded).
- Checkbox defaults applied on register; stable ref callback so error-state changes never re-run it (and never re-apply defaults over user input).
- Dirty/touched bail-out (no state churn when unchanged), double-submit guard, and an async validation **race token** so stale results cannot overwrite fresh ones.
- Shared validation engine: `collectFormErrors` / `collectConstraintErrors` / `createFormErrorStore` + `useFormErrors`.

### 2.4 Charts & data UI

- **BarChart** supports negative values (baseline handling).
- Chart tooltip projects viewBox → stage pixels through the SVG screen CTM (stays pinned when scaled/letterboxed).
- **Command**: controlled value, scroll-into-view on keyboard nav, `Home`/`End` caret handling, O(1) id→index map.
- **DataTable**: `aria-rowcount`/`aria-rowindex`, column-resize cancel/revert + `pointerId` guard + window fallback + clamp, width reconciliation.
- **Calendar**: removed `any`, added `focusedDate`; `InfiniteList` latch so a new `onLoadMore` identity cannot re-fire while the sentinel stays intersecting.
- **ChartPlaceholder** honors height/falsy message.
- **CodeBlock** highlight cache (bounded LRU) so repeated renders skip regex passes.

---

## 3. Accessibility

### 3.1 Charts — accessible data tables

Charts convey values by geometry only. Every chart now renders a visually hidden semantic `<table>` (`.shin-sr-text`) mirroring its data, with an opt-out prop:

```tsx
<LineChart data={data} xKey="label" />              {/* table on by default */}
<LineChart data={data} xKey="label" accessibleData={false} />
```

- New primitive: **`ChartDataTable`** + **`buildChartDataTable`** in `packages/core/src/chart/`.
- Wired into: **Line, Area, Bar, Donut, Funnel, Gauge, Treemap, RadialBar, Radar, Heatmap, Scatter, Candlestick**.
- **Sparkline is intentionally excluded**: it renders an inline `<svg>` (often inside `<p>`/`<td>`), where a sibling `<table>` would violate the HTML content model; its `aria-label` already conveys the trend.

### 3.2 Component fixes

| Fix | File |
| :--- | :--- |
| ContextMenu trigger is keyboard-focusable (`tabIndex=0`) → `Shift+F10` / ContextMenu key works | `core/src/context-menu/ContextMenu.tsx` |
| Combobox exposes a **single** `role="combobox"` (input while open, trigger while closed) + keyboard entry without an input | `core/src/combobox/Combobox.tsx` |
| DatePicker moves focus into the portalled calendar on open | `core/src/date-picker/DatePicker.tsx` |
| Tabs exclude `disabled` tabs from roving focus | `core/src/tabs/Tabs.tsx` |
| Danger/warning toasts use `role="alert"` | `core/src/toast/Toaster.tsx` |
| **Typeahead** for menus/listboxes (first-character + 500 ms buffer) | `primitives/src/a11y/use-roving-registry.ts` (+ Select, menu core) |
| Calendar `aria-current="date"` and `aria-multiselectable` | `core/src/calendar/Calendar.tsx` |
| DataTable pagination is a `role="status"` live region; pager buttons labelled; invalid `aria-selected` on a plain `<table>` removed | `core/src/table/DataTable.tsx`, `table/Table.tsx` |
| Menu labels `role="presentation"`; `CommandGroup`/`SelectGroup` labelled via `aria-labelledby` | menus, `command/Command.tsx`, `select/Select.tsx` |
| Progress value text hidden from AT (avoids double reading) | `core/src/progress/Progress.tsx` |
| CopyButton announces success via a hidden live region | `core/src/codeblock/CopyButton.tsx` |
| Form auto-scroll respects `prefers-reduced-motion` | `primitives/src/form/use-form.ts` |
| Slider `aria-valuetext`; Stat trend + Avatar status screen-reader text; Dropzone `multiple` | various |
| `inert`/`hidden` parity for closing overlays; dead attributes removed | various |

---

## 4. Performance

### 4.1 DataTable

- **Sorting**: shared `Intl.Collator` instead of `localeCompare(..., { numeric, sensitivity })` (which allocates per comparison).
- **Rows**: `DataTableRow` is memoized and receives a per-row `selected: boolean` (not the whole `Set`) with a stable `onToggleExpand` — selecting one row no longer reconciles every row/cell.
- `VirtualizedTableBody` memoized.
- Column lookup uses a prebuilt `Map`; `isAllSelected` has a fast negative path.

### 4.2 Virtualization (`useVirtualList`)

- **One shared `ResizeObserver`** for all items (dispatch by `data-index`) instead of one observer per mounted node.
- Measurement commits **coalesced per animation frame** → a single prefix-sum rebuild per frame during dynamic scrolling (previously O(n) per newly measured item).
- Initial (ref-callback) measurement stays synchronous to keep dynamic layouts jump-free.
- `TreeView` only runs the virtualizer when `virtualized`.

### 4.3 Misc

- `TreeRow` memoized + `content-visibility` opt-in; Toaster transform separated (real `expand`).
- Charts use direct file imports (no barrel) to keep tree-shaking predictable.

---

## 5. New Shared APIs (Headless Primitives)

### 5.1 `useFloatingOverlay` — `@shinui/primitives/overlay`

Collapses the anchored-floating shell (light dismiss + `@floating-ui/dom` positioning + presence) into one hook. Migrated **Popover, Tooltip, Select, Combobox, ContextMenu, DatePicker**.

```ts
const { present, surfaceRef, state } = useFloatingOverlay({
  open, onOpenChange: setOpen,
  referenceRef: triggerRef, contentRef,
  ignoreRefs: [triggerRef], restoreFocusOnEscape: triggerRef,
  placement, strategy, offset: 4,
});
```

### 5.2 `useModalMeta` — `@shinui/primitives/overlay`

Shared id + Title/Description presence bookkeeping for modal-like components. Migrated **Dialog, Drawer** (so `aria-labelledby`/`aria-describedby` never dangle).

### 5.3 `renderTrigger` — `@shinui/core/utils` (ejected as `render-trigger`)

Single dispatch for the `render` prop pattern: element form (merged via `Slot`), function form, or a default element. Migrated **10** trigger/close components.

### 5.4 `useItemCollection` — `@shinui/primitives/state`

Ordered, id-keyed collection backing listbox/menu items (first-seen order, unregister cleanup, O(1) metadata lookup). Adopted by **Combobox** and **Command**.

### 5.5 `getNodeText` — `@shinui/shared/dom`

React-free node-text extraction, used for accessible names and typeahead labels.

### 5.6 `useRovingRegistry` typeahead

`useRovingRegistry(orientation, loop, { typeahead: true })` + `registerItem(id, node, label)` enable first-character typeahead with a timeout buffer.

---

## 6. Bundle Size & Architecture

- **Direct chart imports**: `ScatterChart`, `CandlestickChart`, `Sparkline` import `../chart/*` files directly instead of the engine barrel (per the "direct primary import" rule).
- **RSC boundary**: `VirtualTable` dropped `"use client"` (a pure wrapper that renders the client `DataTable`).
- **Ref merging deduplicated** (`useMergedRefs` → `mergeRefs`).
- **CLI**: the registry now ships a `render-trigger` util (107 registry items: 58 components / 38 hooks / 11 utils) and `normalize.ts` rewrites `../utils/renderTrigger` → `@/lib/render-trigger`, keeping ejections free of dangling imports.

---

## 7. Tooling, Testing & Quality Gates

### 7.1 Deterministic test harness (`test-setup.ts`)

- `ResizeObserver` mock is **element-aware**: reads the target's `getBoundingClientRect()`, falling back to `200×100` for zero-size nodes (preserves layout-dependent tests while enabling responsive assertions).
- `requestAnimationFrame` passes a valid `performance.now()` timestamp.
- Popover API polyfill retained.

### 7.2 Tests added (representative)

- `useHover` late-mount + delays; `useFloatingOverlay` (present/state, Escape focus restore, outside/inside press); `useItemCollection`; `ChartDataTable` (Line/Bar/Donut/Candlestick/Heatmap/Scatter); `useForm` reset-dirty + field-unmount; `useSet` reset initial-only; `useMutationObserver` no-recreate; roving clamp; Escape dismisses only the topmost overlay; Combobox single-role; ContextMenu keyboard entry.

### 7.3 Gates

```
bun test              → 595 pass / 0 fail
bunx tsc -b           → 0 errors
bun run build         → ESM + CJS + styles + CLI registry
bun run check:budget  → PASS   # historical; budget tool removed after this snapshot
bun run check:exports → PASS
bun run check:deps    → PASS
bun run check:node-interop → 152 entrypoints (ESM + CJS)
bun run check:spacing → PASS
bun run check:color   → PASS
biome check packages  → clean
```

---

## 8. Bundle Budget Changes

Budgets were raised only where real, verified features were added (headless extractions are externalized and largely bundle-neutral; chart a11y tables are inlined):

| Subpath | Before → After (KB gzip) | Reason |
| :--- | :--- | :--- |
| `@shinui/primitives (index)` | 11.0 → **11.8** | `useItemCollection`, `useFloatingOverlay`, `useModalMeta` |
| `@shinui/primitives (a11y)` | 3.5 → **4.0** | typeahead in `useRovingRegistry` |
| `@shinui/primitives (overlay)` | 2.7 → **4.6** | `useFloatingOverlay` + `useModalMeta` |
| `@shinui/core (chart)` | 5.0 → **5.4** | `ChartDataTable` + `buildChartDataTable` |
| `@shinui/core (line-chart)` | 6.4 → **6.7** | accessible data table |
| `@shinui/core (area-chart)` | 6.6 → **6.9** | accessible data table |
| `@shinui/core (bar-chart)` | 5.8 → **6.1** | accessible data table |
| `@shinui/core (scatter-chart)` | 3.4 → **3.7** | accessible data table |
| `@shinui/core (candlestick-chart)` | 2.9 → **3.2** | accessible data table |
| `@shinui/core (combobox)` | 3.6 → **3.8** | single-role tracking + keyboard entry |
| `@shinui/core (select)` | — → **3.9** | typeahead + group labelling |

---

## 9. Deferred / Recommended Next Steps

Evaluated during this effort and intentionally **not** taken (documented with rationale):

1. **Merge Line/Area into a shared cartesian shell (~275 duplicated lines).** This is a *source* maintainability win only — each subpath inlines shared code, so per-subpath gzip does not shrink, and the refactor is high-risk against the chart suite. Revisit only if a shared runtime module is externalized.
2. **Reuse `useChartInteraction`/`ChartGrid` in Scatter/Candlestick.** Reusing `ChartGrid` for candlestick is roughly size-neutral-to-negative (the inline grid is smaller); the interaction hook would need a 2D closest-point strategy. Net bundle win exists but the change is large.
3. **Split static modal slots (`Dialog/Drawer/AlertDialog` Header/Footer/Title) into server files.** Moderate structural churn (ejection file set) for a small client-JS win.
4. **`ChartTooltip` reusing `createSVGProjector`.** Not a true duplicate — the two use opposite CTM directions (client→viewBox vs viewBox→client).
5. **`VirtualGrid` avoiding `data.slice()` per row.** Marginal: React must produce an element array anyway.
6. **`useIdle`/`useIntersectionObserver` inline arrays.** Normalized defensively, but no internal consumer currently relies on the previous churny behavior.

---

## 10. File Index (new/changed, non-exhaustive)

**New primitives / shared**
- `packages/primitives/src/overlay/use-floating-overlay.ts`
- `packages/primitives/src/overlay/use-modal-meta.ts`
- `packages/primitives/src/state/use-item-collection.ts`
- `packages/primitives/src/performance/use-merged-refs.ts`
- `packages/shared/src/dom/text.ts`

**New core**
- `packages/core/src/utils/renderTrigger.tsx`
- `packages/core/src/chart/ChartDataTable.tsx` (+ `buildChartDataTable` in `chart-utils.ts`)

**Consolidated consumers**
- Overlays: `popover/`, `tooltip/`, `select/`, `combobox/`, `context-menu/`, `date-picker/`
- Modals: `dialog/`, `drawer/`
- Triggers: `popover/`, `dialog/`, `drawer/`, `tooltip/`, `dropdown-menu/`, `menubar/`, `select/`, `combobox/`, `context-menu/`, `date-picker/`

**Tooling**
- `test-setup.ts`, `bundle-budget.json` (removed later), `packages/cli/scripts/build-registry.ts`, `packages/cli/src/utils/normalize.ts`

---

_For the normative rules these changes comply with, see the [documentation index](../README.md) and [architecture](../architecture.md)._

---

## 11. Round 2 — Edge-case & Bug Remediation

A per-component adversarial audit (all 59 `core` components + their primitives) surfaced edge cases and latent bugs. The following were fixed (tests added where noted); verification unchanged (`bun test` **620 pass / 0 fail**, all gates + Biome green).

### 11.1 Data correctness (P0)

| Fix | File |
| :--- | :--- |
| **Non-finite chart data no longer blanks a series.** `NaN`/`Infinity` previously reached `scaleY` → `.toFixed()` → an invalid `d` attribute, so the browser dropped the whole `<path>`. Added `toFiniteNumber()` and applied it across `normalizeData`, the cartesian layout, and every specialized chart (scatter, candlestick, heatmap, radar, gauge, funnel, donut, radial-bar, treemap, bar). | `chart/chart-utils.ts`, `chart/use-chart-layout.ts`, `*-chart/*` |
| **DataTable row ids are global across pages.** A row without an explicit `id`/`key` used its page-local index, so page 2 reused page 1's ids (selection/`key`/`aria-rowindex` collisions). Added `rowIndexBase` and threaded a precomputed `rowId` into each row. | `table/use-data-table.ts`, `table/DataTable.tsx` |
| **Dropzone no longer recurses.** The nested `<input type=file>` bubbled `input.click()` back into the zone's `onClick` (unbounded recursion). Added `stopPropagation` on the input, composed consumer handlers, and a `window` drop/dragend reset for stuck drag state. | `dropzone/Dropzone.tsx` |
| **Combobox keeps caret keys.** `Home`/`End` in the search input now move the text caret instead of the active option; `triggerDisabled` can no longer re-enable a disabled group. | `combobox/use-combobox.ts`, `combobox/Combobox.tsx` |

### 11.2 Keyboard / APG (P1)

- **CommandDialog** hotkey works while its input is focused (`enableInInputs`); **Command** clamps `activeIndex` when the visible set shrinks and no longer selects an item when Enter hits the clear-search button.
- **TreeView** `ArrowLeft`/`ArrowRight` are no-ops on `disabled` nodes.
- **DropdownMenu** restores focus to the trigger on close and opens on `ArrowDown`/`ArrowUp`.

### 11.3 Form correctness (P2)

- Shared **`readFormValues`** (new `@shinui/primitives/form` export) gives `<Form>` and `useForm.getValues` proper HTML5 coercion: numbers as numbers, checkboxes as booleans, radio groups and `<select multiple>` as arrays (previously collapsed to the last entry / raw strings).
- `<Form>` now honors a **function `action`** (React 19 Action) and handles `RadioNodeList` when focusing the first invalid field.
- `setValue` dispatches `input`/`change` so controlled inputs re-render.
- `Input`/`Textarea`/`NativeSelect` no longer emit a **dangling `aria-describedby`** when both `error` and `helperText` are set.
- **Calendar**: `PageUp`/`PageDown` clamp the day (Jan 31 → Feb, not Mar 3) and keyboard navigation skips disabled dates.

### 11.4 Component edge cases (P3)

- **Button**: strips button-only props on the anchor variant (`disabled` is now inert via `aria-disabled` + removed `href`), and defaults `type="button"`.
- **Avatar**: new client `AvatarImage` island hides a failed image so the server-rendered fallback shows; `AvatarGroup` overflow `+N` is `aria-hidden`.
- **Accordion**: unique per-instance `<details name>` (document-scoped groups no longer collide across accordions).
- **Drawer**: `touch-action` follows `side` (`pan-x` for top/bottom) so drag-to-dismiss works on touch.
- **Progress**/**Slider**: zero/`NaN` range no longer produces `NaN%`.
- **Toast**: `onDismiss` fires for replaced/trimmed cards; Escape on the notification region dismisses the front card.
- **ButtonInteractive**: monotonic ripple ids (no `Date.now()` collisions) + navigation blocked while loading.
- **CodeBlock**: phrasing-content wrappers (`<span>`) inside `<pre>`/`<code>`; copy text derived from `html`; **micro-highlighter** treats `#` as a comment only at line start.
- **CopyButton**: surfaces clipboard failure (error label + live region).
- **Badge**/**Heading**/**EmptyState**: `NaN`/negative count guard, heading-level clamp, and an `as` prop.

### 11.5 Chart robustness (P4)

`xDomain` clamped to data bounds; `legend` renders for `left`/`right`; oversized padding clamped; stale hover reset when data shrinks; stable scatter point keys; treemap/radial-bar a11y tables kept in sync with what is drawn; all-series-hidden bar charts no longer paint misleading zero bars.

### 11.6 Deferred (with rationale)

- **Tabs / Popover `aria-controls` when the target is unmounted**: dangling IDREFs are tolerated and existing tests encode the current behavior.
- **`FormControl` double announcement** (`aria-describedby` + `aria-errormessage`): reverted — the test suite encodes the `aria-describedby` contract and `aria-errormessage` support is uneven.
- **Lower-value/riskier items** not taken: Breadcrumb collapse, ScrollArea `tabIndex` gating, Separator prop typing, `FormDescription` SSR first paint, micro-highlighter quadratic re-insertion, `useVirtualList` measurement keying, DataTable sticky-column offsets / resize-listener unmount cleanup / virtualized row measurement, and the chart interaction projector cache.


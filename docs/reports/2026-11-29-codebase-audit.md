# Codebase Audit Report: Dead Code, Duplication, and Maintainability

> **Type:** Report · **Status:** Frozen
> **Snapshot:** Working tree 2026-11-29 (post-beta) · **Commit:** `33eeb5d` + uncommitted change set
> **Owner:** @shinui/maintainers · **Last reviewed:** 2026-11-29
> **Applies to:** v0.1.x
> **Scope:** `packages/{shared,primitives,core,tokens,cli}`, `apps/docs`, `scripts`
> **Normative rules:** [Architecture](../architecture.md) · [Review Gates](../review-gates.md) · [Agent Rules Index](../agent-rules.md)

This report records a code-level audit of the current working tree: dead code, duplicated logic,
maintainability hotspots, runtime micro-optimizations, and test-quality gaps. It is a snapshot, not
a normative document; the rules in [Architecture](../architecture.md) and
[Review Gates](../review-gates.md) still win on any conflict.

**Verification at snapshot:** `bun run typecheck` clean · `bun run lint` clean ·
`bun test` **902 pass / 0 fail / 151 files** · coverage gate **92.05% lines / 88.51% functions** ·
all `check:*` gates pass.

**Post-remediation verification:** `bun run typecheck` clean · `bun run lint` clean (989 files) ·
`bun test` **934 pass / 0 fail / 155 files** · `bun run build` clean · all `check:*` gates pass.

---

## 1. Summary

| Area | Result |
| :--- | :--- |
| **Repository health** | Typecheck, Biome, unit tests, circular deps, exports, packages, tokens, spacing, color, widths, CSS deps, dogfooding, rules, and docs gates all pass. |
| **Hygiene** | No `any`, `@ts-ignore`, `TODO/FIXME`, `forwardRef`, `useContext(`, `defaultProps`, or proxy re-exports in source. |
| **Dead code** | One CSS rule that hides a real UI bug, three unnecessary internal exports, one duplicated hydration store. |
| **Duplication** | Three Intl formatter caches, fourteen hand-rolled clamps, duplicated slug-page metadata, duplicated day comparison. |
| **Maintainability** | Four files over 600 lines / 30 hooks; two hooks exceed nesting depth 9. |
| **Tests** | Three files below 60% line coverage; 14% of assertions are `toBeDefined`/`toBeTruthy`; `act()` warnings from rAF-driven tests. |
| **Packaging** | 10 non-blocking `check:packages` warnings (missing `repository`/`homepage`). |

---

## 2. Method

All evidence comes from the current working tree, using read-only analysis:

- Import-graph analysis over 699 TS/TSX files: exports with zero external references, orphan files,
  and public-entry reachability.
- Shingle-based clone detection (14-line windows) across `packages/*` and the docs app.
- CSS audit: classes emitted by TSX but never styled, rules styled but never emitted, and token
  definitions never consumed.
- Complexity metrics: file length, maximum brace depth, `if` count, ternary count, hook count.
- Coverage from a fresh `bun run test:coverage` run; gate runs for every `check:*` script.

---

## 3. Findings

### 3.1. Dead code and API honesty

| ID | Finding | Location |
| :--- | :--- | :--- |
| A1 | `.shin-toast-action-button` is styled for rich toasts, but the Toaster renders the action as a plain `<Button>` with no such class. The documented accent styling never applies. This is dead CSS hiding a visual bug, not merely unused code. | `packages/core/src/toast/toast.css:226`, `packages/core/src/toast/Toaster.tsx:311` |
| A2 | Internal-only exports that no other file imports and no public entry reaches: `TextMeasurer`, `UseStorageHook`, `runCLI`. | `core/src/table/fit-content.ts:12`, `primitives/src/sensors/create-storage-hook.ts:8`, `cli/src/index.ts:48` |
| A3 | `formatMonthYear`/`getWeekdays` in `@shinui/shared/date` overlap with `CalendarSystem.formatMonthYear` and bypass its cached formatter. | `shared/src/date/index.ts:43,141`, `shared/src/date/calendar-system.ts:246` |

Notes:

- `.shin-scroll-reveal` is **not** dead: the docs landing page uses it.
- The 16 `shin-*` classes emitted without CSS rules are intentional structural or test hooks.
- No orphan source files exist outside build scripts, Playwright specs, generated registries, and
  dynamically imported playgrounds/search.

### 3.2. Duplication and shared-helper reuse

| ID | Finding | Location |
| :--- | :--- | :--- |
| B1 | Three separate `Intl.DateTimeFormat` caches plus two uncached allocations. | `DatePicker.tsx:20-34`, `DateTimePicker.tsx:31-53`, `calendar-system.ts:102-114`, `date/index.ts:43,148` |
| B2 | `Portal` re-implements the `useMounted` external store (`subscribe`, client/server snapshots). | `core/src/utils/Portal.tsx:15-17,31` vs `primitives/src/sensors/use-mounted.ts` |
| B3 | Fourteen hand-rolled `Math.min(Math.max(...))` clamps while `clamp` is mandatory from `@shinui/shared/math`. Twelve are direct replacements. | `ChartTooltip.tsx:86`, `use-chart-layout.ts:65-68`, `ChartReferenceAreas.tsx:92-93`, `CandlestickChart.tsx:208`, `RadarChart.tsx:185`, `ScatterChart.tsx:132`, `Calendar.tsx:230`, `ScrollProgress.tsx:55`, `SplitPanes.tsx:99`, `use-presence.ts:25` |
| B4 | Component and hook doc pages duplicate `generateStaticParams`, `generateMetadata`, and the page shell. | `apps/docs/app/docs/components/[slug]/page.tsx`, `apps/docs/app/docs/hooks/[slug]/page.tsx` |
| B5 | `CalendarHeader` formats the month/year label two to four times per render; one label is computed even when the active layout does not use it. | `core/src/calendar/CalendarHeader.tsx:87-101,127-133,185` |
| B6 | `isSameLocalDay` duplicates the exported `isSameDay`. | `shared/src/date/calendar-system.ts:122`, `shared/src/date/index.ts:6` |

No other clone cluster exceeds 15 lines.

### 3.3. Large files and hook decomposition

| ID | Finding | Location |
| :--- | :--- | :--- |
| C1 | `useDataTable` is one 777-line hook with eight numbered sections and 35 hook calls. | `core/src/table/use-data-table.ts` |
| C2 | `DataTable` is one 777-line component mixing toolbar, header, resize FLIP animation, body, and pagination. | `core/src/table/DataTable.tsx` |
| C3 | `useForm` reaches brace depth 10 with 39 `if`s and 16 hook calls in 422 lines. | `primitives/src/form/use-form.ts` |
| C4 | `BarChart` is 726 lines with 68 ternaries; layout and series math live in the render body instead of hooks. | `core/src/bar-chart/BarChart.tsx` |
| C5 | The listbox family is large (`Select` 628, `Combobox` 657, `Command` 610); shared internals should be evaluated after C1/C4. | `core/src/{select,combobox,command}` |

### 3.4. Runtime performance

- **D1:** repeated Intl formatting in `CalendarHeader` (B5) and uncached formatters in
  `@shinui/shared/date` (B1). Both are render-path allocations, not correctness issues.
- **D2:** module-level date formatter caches are unbounded by locale/calendar. Practical risk is low;
  bound them or document the assumption.
- **D3:** charts and tables are already memoized (`BarChart` computation is inside `useMemo`;
  `useDataTable` memoizes filtering, sorting, and pagination). `CodeBlock` uses a bounded cache.
  No action needed.
- No O(n²) loops or prop-mutating sorts were found; the only `.sort()` runs on a fresh
  `Array.from` copy.

### 3.5. Test quality and coverage

| ID | Finding |
| :--- | :--- |
| E1 | Line coverage below 60% in `HeatmapChartInteractive.tsx` (46.2%), `ChartTooltip.tsx` (47.2%), and `primitives/form/constraint-validation.ts` (54.3%). |
| E2 | 362 of 2,637 assertions (~14%) are `toBeDefined()`/`toBeTruthy()`; high-value ones should assert specific values or attributes. |
| E3 | React `act()` warnings originate from Calendar tests whose rAF updates fire after the test body. |
| E4 | `Toast.test.tsx` is 767 lines and covers many concerns; split by behavior if it grows further. |

### 3.6. Docs app maintainability

- **F1:** duplicated slug-page logic (see B4).
- **F2:** `PlaygroundControls.tsx` is 322 lines holding seven control components; split per control
  type.
- **F3:** `content/registry.ts` and `generated-playgrounds.ts` are generated but committed; CI
  verifies freshness. Keep as is.

### 3.7. Release and process hygiene

- **G1:** all five publishable packages lack `repository` and `homepage`, producing 10 non-blocking
  `check:packages` warnings.
- **G2:** the working tree carries a large uncommitted change set on a single-commit history;
  structural refactors should start from a checkpoint.
- **G3:** changesets run in prerelease mode (`beta`); public behavior changes need a changeset.

---

## 4. Recommended actions

| Priority | Action | Items |
| :--- | :--- | :--- |
| P1 | Restore the toast action class and add a regression test (or delete the dead rule if the plain action button is intended). | A1 |
| P1 | Drop internal-only exports; reuse `useMounted` in `Portal`. | A2, B2 |
| P2 | Consolidate Intl formatters behind one cached helper; unify `isSameDay`. | B1, B6, D1 |
| P2 | Replace cold-path hand-rolled clamps with `clamp`. | B3 |
| P2 | Compute the Calendar header label once per render. | B5 |
| P3 | Split `useDataTable`, `DataTable`, `useForm`, `BarChart`, and `PlaygroundControls` into focused modules with unchanged public behavior. | C1–C4, F2 |
| P3 | Share the docs slug-page metadata factory. | B4, F1 |
| P4 | Add focused tests for the three low-coverage files and strengthen high-value assertions. | E1, E2 |
| P4 | Add `repository`/`homepage` metadata to publishable packages. | G1 |

Deferred: listbox consolidation (C5) depends on in-flight listbox work; it should land after that
work is checkpointed. The `act()` cleanup and the picker/calendar/docs items landed in the
remediation handoff pass — see §5.

---

## 5. Remediation status (2026-11-29)

Landed in the working tree:

| Item | Change | Verification |
| :--- | :--- | :--- |
| A1 | Toaster emits `shin-toast-action-button` for rich-toast actions; regression test asserts the class and `data-rich`. | Toast tests pass |
| A2 | Dropped `export` from `TextMeasurer`, `UseStorageHook`, and `runCLI`. | Typecheck/lint clean |
| B2 | `Portal` now uses `useMounted` instead of a local external store. | utils + overlay tests pass |
| B1/B6/D1 | Added `getCachedDateTimeFormat` to `@shinui/shared/date`; `formatMonthYear`, `getWeekdays`, and `isSameDay` share it. | shared date tests pass |
| B3 | Replaced cold-path hand-rolled clamps in `ChartTooltip`, `use-chart-layout`, `ChartReferenceAreas`, `CandlestickChart`, `RadarChart`, and `ScatterChart`. | chart tests pass |
| C1 | `useDataTable` (777 lines) split into seven internal hooks; `use-data-table.ts` is 223 lines with an unchanged return shape. | table tests pass |
| C2 | `DataTable` (777 lines) reduced to 571 lines via `use-sort-flip`, `use-sort-announcement`, `DataTableToolbar`, `DataTableSortTrigger`, `DataTableResizeHandle`, and `DataTablePagination`. | table tests pass |
| C3 | `useForm` reduced from 422 to 299 lines via `form-field-id`, `focus-first-invalid`, `form-errors-state`, and `form-register` (internal modules named so they do not become public CLI hook items). | form tests pass |
| C4 | `BarChart` layout/series math moved to `use-bar-chart-layout`; `BarChart.tsx` is 572 lines. | chart tests pass |
| F2 | `PlaygroundControls` split into per-control files under `apps/docs/components/playground/controls/`. | typecheck/lint clean |
| E1 | Added `ChartTooltip` and `constraint-validation` test files and expanded heatmap keyboard/pointer coverage. | 919 tests, coverage 92.80% |
| E2 | Strengthened the weak semantic-table assertions in `Table.test.tsx`. | test passes |

Deferred behind a human checkpoint (those files were being edited during this pass): the checkpoint
was approved on 2026-11-29 and every one of these items except C5 landed in the handoff pass below.

Landed in the remediation handoff pass (second pass, 2026-11-29):

| Item | Change | Verification |
| :--- | :--- | :--- |
| A1 | `useRovingRegistry` and `useItemCollection` share `useDomOrderedIds` (`packages/primitives/src/state/dom-ordered-ids.ts`, internal and not barrel-exported); four ordering tests added. | primitives 162 pass; full suite 923 tests |
| B1 | `DatePicker` and `DateTimePicker` format through the shared `getCachedDateTimeFormat`; both per-module formatter caches deleted. | picker tests 24 pass |
| B2 | `CalendarHeader` computes the month/year label once per render and reuses it in the label, level, and dropdown captions. | calendar tests 27 pass |
| B3 | `Calendar` (`monthTarget`), `ScrollProgress`, and `SplitPanes` use `clamp` from `@shinui/shared/math`. | calendar, scroll-progress, and resizable tests pass |
| B4/F1 | The component and hook `[slug]` pages render through `DocSlugPage` and build metadata with `buildDocMetadata`. | check:docs, check:component-docs, build:docs, 120 smoke e2e |
| E3 | `Calendar.test.tsx` wraps both programmatic `focus()` calls in `act()`. | 0 "not wrapped in act" warnings |
| A1-changeset | `.changeset/toast-action-accent.md` created; the earlier file-creation denial did not reproduce. | `bunx changeset status` parses it |

Still open:

- C5 listbox consolidation, still behind the in-flight listbox work.
- G1 `repository`/`homepage`: skipped by the maintainer on 2026-11-29 because no public repository
  or docs URL is confirmed. `check:packages` keeps its non-blocking warnings; nothing was invented.
- Wave E optional follow-ups (`useCombobox` split, `VirtualGrid` flattening, resize-session
  extraction) are unstarted.

## 6. Deferred work — implementation plan

### 6.1. Updated hotspots after Phases 1–4

| File | Lines | Max depth | Note |
| :--- | ---: | ---: | :--- |
| `packages/core/src/combobox/Combobox.tsx` | 657 | 7 | Largest remaining component; next structural target (hot). |
| `packages/core/src/table/use-table-column-resizing.ts` | 397 | 7 | New hotspot created by the C1 split; cohesive drag state machine. |
| `packages/core/src/combobox/use-combobox.ts` | 398 | 6 | 32 `if`s; filter/active-index/keyboard brain of Combobox. |
| `packages/core/src/virtual-list/VirtualGrid.tsx` | 193 | 8 | Small but deeply nested; flattens with early returns. |
| `packages/core/src/table/DataTable.tsx` | 572 | 6 | Down from 777. |
| `packages/core/src/bar-chart/BarChart.tsx` | 572 | 6 | Down from 726. |
| `packages/primitives/src/form/use-form.ts` | 300 | 6 | Down from 422 (depth was 10). |

### 6.2. New findings from this evaluation pass

| ID | Finding | Evidence |
| :--- | :--- | :--- |
| N1 | `useRovingRegistry` and `useItemCollection` duplicate the same DOM-order registry algorithm (~45 lines): nodes ref, order state/ref, tail-fast-path registration, neighbour re-sort, unregister. | `a11y/use-roving-registry.ts:87-130` vs `state/use-item-collection.ts:35-106` |
| N2 | The remaining `act()` warnings have a single, known cause: the calendar navigation test calls `day10.focus()` **outside** `act()`, which fires `onFocus` state updates in `CalendarDayGrid` and `Calendar`. | `calendar/__tests__/Calendar.test.tsx:138` |
| N3 | `CalendarHeader` calls `formatMonthYear` five times per render, and builds `levelLabel` even when the active layout does not use it. | `calendar/CalendarHeader.tsx:88,101,127,133,185` |
| N4 | `useCombobox` will be the next large hook after the hot work: query state, active-index ref/state, filtered values, index maps, and keyboard handling in one 398-line function. | `core/src/combobox/use-combobox.ts:116-398` |
| N5 | The docs slug pages can share a 20-line server component plus a metadata helper; both pages already agree on the shape. | `app/docs/components/[slug]/page.tsx`, `app/docs/hooks/[slug]/page.tsx` |

### 6.3. Wave A — cold primitives (unblocked today)

**A1. Extract `useDomOrderedIds` (resolves N1).**

- New file `packages/primitives/src/state/dom-ordered-ids.ts` (**no `use-` filename prefix**, so it does not become a public CLI hook item). Export `useDomOrderedIds()` returning `{ order, orderRef, nodesRef, register, unregister }`; move the ordering algorithm verbatim from `useRovingRegistry`.
- `useRovingRegistry` keeps labels/typeahead/roving and delegates ordering.
- `useItemCollection` keeps its metadata map and delegates ordering; its `registerItem` still returns the cleanup by wrapping `register`/`unregister`.
- New focused test `state/__tests__/dom-ordered-ids.test.tsx` for mount-order, re-registration re-sort, and unregister.
- Public APIs unchanged; no docs pages needed.
- Verify: `bun test packages/primitives`, `bun run typecheck`, `bun run lint`, `bun run check:deps`, `bun run check:hook-docs` (must stay 32 hooks).
- Risk: low–medium (algorithm moved verbatim, covered by both existing suites).

### 6.4. Wave B — hot package files (needs checkpoint)

**B1. Picker formatter migration.** Replace the two local caches with `getCachedDateTimeFormat` (exact diffs in section 5 of this report). Verify `bun test packages/core/src/date-picker packages/core/src/date-time-picker`.

**B2. Calendar header single label (N3).** Compute `const monthYearLabel = calendarSystem.formatMonthYear(currentMonth, locale);` once, use it for `monthLabelText`, `levelLabel`, and both JSX sites; build `levelLabel` only when `captionLayout === "level"`. Verify the five caption-layout tests.

**B3. Remaining clamps.** `clamp(month, 1, getMonthsInYear(year))`, `clamp(scrollY / maxScroll, 0, 1)`, `clamp(next, minSize, upper)` in `Calendar.tsx`, `ScrollProgress.tsx`, `SplitPanes.tsx`.

**B4. `act()` warning fix (N2).** Wrap the programmatic focus:
```ts
act(() => {
  day10.focus();
});
```
Then re-run `bun test packages/core/src/calendar`; the warning count must reach 0.

**B5. Changeset.** Create `.changeset/toast-action-accent.md` (content in section 5).

### 6.5. Wave C — docs app (needs checkpoint)

**C1. Slug-page factory (N5).**

- New `apps/docs/components/docs/DocSlugPage.tsx` (RSC): accepts `doc: DocItemView | undefined`, `kind`, optional `extra: ComponentType`, optional `extraToc: readonly TocItem[]`; calls `notFound()` and renders `DocArticle`.
- New `apps/docs/lib/doc-metadata.ts`: `buildDocMetadata(doc)` returning `{ title, description }` or `{}`.
- Both `[slug]/page.tsx` files shrink to data lookup + `<DocSlugPage …>`.
- Verify: `bun run check:docs`, `bun run check:component-docs`, `bun run build:docs`, `bun run test:e2e:smoke`.

### 6.6. Wave D — release metadata (needs information)

**D1.** Add `repository` + `homepage` to all five manifests once the canonical GitHub URL and docs domain are known. Verify: `bun run check:packages` (0 warnings).

### 6.7. Wave E — optional follow-ups (after B/C)

- **E1 (N4):** split `useCombobox` into `use-combobox-query`, `use-combobox-active-index`, and `use-combobox-keyboard`, keeping its public return shape.
- **E2:** flatten `VirtualGrid` (early returns instead of nested conditionals).
- **E3:** extract the drag-session state machine from `use-table-column-resizing` if it grows past ~450 lines.

### 6.8. Gates per wave

| Wave | Command set |
| :--- | :--- |
| A | `bun test packages/primitives` → `bun run typecheck` → `bun run lint` → `check:deps` → `check:hook-docs` |
| B | per-package tests → `bun run typecheck` → `bun run lint` → full `bun test` |
| C | `check:docs` → `check:component-docs` → `build:docs` → `test:e2e:smoke` |
| D | `check:packages` |
| Final | `typecheck` → `lint` → `bun test` → `build` → all `check:*` → `test:coverage` |

## 7. Reproduction

```bash
bun run typecheck
bun run lint
bun test
bun run test:coverage
bun run check:deps
bun run check:exports
bun run check:packages
bun run check:tokens
bun run check:spacing
bun run check:color
bun run check:widths
bun run check:css-deps
bun run check:dogfood
bun run check:rules
bun run check:docs
```

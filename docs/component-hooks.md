# Component & Hook Architecture Guidelines

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-10-21
> **Applies to:** v0.4.x
> **Canonical for:** hook extraction decisions, package boundaries, structured-slice API design
> **Related:** [Architecture](./architecture.md) · [Review Gates](./review-gates.md) · [CSS Naming](./css-naming.md)

**Objective:** Define objective criteria for when to extract — and when not to extract —
custom hooks from UI components, protecting ShinUI's **Web Platform First** and
**Server-By-Default** philosophy.

---

## 1. Context & Architecture Schools

In the React ecosystem, UI libraries typically follow one of three paradigms:
1. **Component-Only (All-in-one):** All state, handlers, and JSX are bundled into a single component file.
2. **Full Headless Library:** Every component pairs with an extracted hook (e.g., React Aria Hooks, Downshift, Zag.js), requiring users to build markup and styles from scratch.
3. **Compound + Selective Headless (ShinUI):** Delivers accessible, styled, production-ready components out of the box, **extracting headless hooks only for components with complex state machines or heavy data pipelines**. This supports custom layouts (cards, kanban boards, custom dashboards) without imposing assembly overhead on simpler elements.

---

## 2. The Decision Matrix

To prevent arbitrary hook proliferation and code fragmentation, ShinUI evaluates components against a 3-step decision matrix:

```
                            ┌───────────────────────────────┐
                            │ Component Under Evaluation    │
                            └───────────────────────────────┘
                                            │
                    ┌───────────────────────┴───────────────────────┐
                    │                                               │
         [≥ 2 State / Logic Axes]                        [< 2 State Axes / Native]
         - Sort + Filter + Select                        - Modal (<dialog> native)
         - Roving Focus + Registration                   - Accordion (<details> native)
         - Drag/Drop / Virtualization                    - Button / Switch / Input
                    │                                               │
         ┌──────────▼──────────┐                         ┌──────────▼──────────┐
         │ High Headless Need? │                         │ Keep Component-Only │
         └──────────┬──────────┘                         │ DO NOT extract hook │
                    │                                    │ 0 KB Client Overhead│
         ┌──────────┴──────────┐                         └─────────────────────┘
         │                     │
       [YES]                  [NO]
         │                     │
┌────────▼────────┐   ┌────────▼────────┐
│ EXTRACT HOOK    │   │ Keep inline     │
│ Co-located Core │   │ Component JSX   │
│ Public Export   │   └─────────────────┘
└─────────────────┘
(e.g., useDataTable)
```

### Component Evaluation Table

| Component | State / Logic Axes | Headless UI Need | Decision | Architectural Rationale |
| :--- | :---: | :---: | :---: | :--- |
| **`<DataTable />`** | 5 (Sort, Filter, Select, Page, Resize) | **Very High** (Card view, Kanban, Dashboard) | **EXTRACT `useDataTable`** | Isolates the data processing pipeline, reducing component JSX from 568 lines to ~280 lines. |
| **`<VirtualList />`** | 2 (Scroll range, Dynamic measurement) | **Existing Hook** | **ALREADY EXTRACTED** (`useVirtualList`) | Virtualization logic lives independently in `@punctul/primitives/performance`. |
| **`<DropdownMenu />`** | 2 (Roving focus, Item registration) | Moderate | **Keep Compound UI** | Composes `useRovingRegistry` (through the core `menu-core` view layer) + `Popover`; an extra hook would fragment component ergonomics. |
| **`<Modal />`** | 1 (Sync HTML5 `<dialog>`) | Very Low | **NO COMPONENT HOOK** | Native `<dialog>` manages the Top Layer, backdrop, and Escape key. The generic platform wrappers `useNativeDialog` and `useModalMeta` are shared primitives; a Modal-specific hook would only duplicate them. |
| **`<Accordion />`** | 0 (Native `<details name="...">`) | None | **BAN HOOK** | 100% Server Component, 0 KB client JavaScript. |
| **`<Button />`** | 0 (Native `<button>` / `<a>`) | None | **BAN HOOK** | React 19 Server Component supporting `formAction`. |
| **`<Switch />` & `<Input />`** | 1 (Native Form Control) | Low | **NO COMPONENT HOOK** | Switch uses the generic `useControllableState` primitive for dual controlled/uncontrolled state; Input relies on native HTML5 constraints. Neither needs a component-specific hook. |
| **Charts (`<Sparkline />`...)**| 0 (Math SVG path calculation) | Math utility | **Use Pure Helpers** | Computes SVG paths with pure functions from `@punctul/shared/math` (for example `getMonotoneSplinePath`) without requiring hook state. |

---

## 3. Package Boundaries: `@punctul/primitives` vs. `@punctul/core`

A crucial architectural consideration: **"Where should an extracted hook live?"**

### 3.1. `@punctul/primitives` (Micro-primitives)
- **Characteristics:** Completely generic, zero UI or domain dependencies, agnostic of CSS classes and application models.
- **Examples:**
  - `@punctul/primitives/state`: `useControllableState`, `useToggle`, `useItemCollection`
  - `@punctul/primitives/a11y`: `useRovingFocus`, `useRovingRegistry`, `useDismiss`, `useHotkey`, `useClipboard`
  - `@punctul/primitives/performance`: `useVirtualList`, `useMeasure`, `useSlidingIndicator`, `useIntersectionObserver`, `useDebounce`, `useHover`, `useMergedRefs`, `useIsomorphicLayoutEffect`
  - `@punctul/primitives/overlay`: `useFloating`, `useFloatingOverlay`, `useModalMeta`, `useNativeDialog`
  - `@punctul/primitives/sensors`: `useMediaQuery`, `useLocalStorage`, `useColorMode`, `useScroll`, `useScrollSpy`, `useMounted`, `useReducedMotion`
  - `@punctul/primitives/form`: `useForm`
  - `@punctul/primitives/motion`: `usePresence`, `useAnimatedList`, `useAnimatedNumber`, `useFlipTransition`
- **Shared utilities (not hooks):** `@punctul/shared/dom` (`mergeRefs`, `getNodeText`), `@punctul/shared/math`, `@punctul/shared/date`, `@punctul/shared/style`, `@punctul/shared/text` (`normalizeSearchText`).

### 3.2. `@punctul/core` (Co-located Component Hooks)
- **Characteristics:** Bound to component domain types (`ColumnDef`, `SortDescriptor`, `SelectionMode`, row IDs).
- **Location:** Co-located in the component's directory (`packages/core/src/<component>/use-<component>.ts`).
- **Form note:** The form error subscription hook `useFormErrors` is a core-domain hook exported from `@punctul/core/form`; it is not part of `@punctul/primitives/form`.
- **Export Contract:** Exported via the component's client subpath:
  ```ts
  // packages/core/src/table/data/index.ts
  export { DataTable, type DataTableProps } from "../DataTable";
  export { useDataTable, type UseDataTableOptions, type UseDataTableReturn } from "../use-data-table";
  ```
- **Benefits:** Consumers import `import { DataTable, useDataTable } from "@punctul/core/table/data"`. This prevents circular dependencies and protects `@punctul/primitives` from domain bloat.

### 3.3. Folder Layout Inside `packages/core/src`

A component folder stays flat while it is small. Public entrypoints are the only folders that carry an
`index.ts`: the build turns each of them into a subpath, so grouping folders must not have one.

| Folder | Holds |
| :--- | :--- |
| `<component>/` | `index.ts`, the main component, `<component>.css`, shared types |
| `<component>/interactive/` | Client entrypoint and the components that exist only for it |
| `<component>/parts/`, `hooks/`, `utils/` | Internal groups for large families (`table`, `chart`) |
| `internal/{components,render,hooks,menu}/` | Helpers shared across components, not public |

`chart/interactive` and `table/data` are aggregating client entrypoints: they re-export from the
component's internal folders. A new `internal/` module that the CLI must eject also needs an entry in
`packages/cli/src/utils/core-utils-manifest.ts`.

---

## 4. React Server Component (RSC) Boundaries

ShinUI enforces a strict **Server-By-Default** standard:
1. **Never drag `'use client'` into static components:**
   Extracting a hook for a Server Component (`Button`, `Accordion`, `Table`) forces the component to adopt `'use client'`, sacrificing server streaming and increasing client JavaScript bundles.
2. **Confine hooks to client boundaries:**
   Hooks may only initialize within genuine Client Components (`DataTable.tsx`, `VirtualList.tsx`, `Popover.tsx`).
3. **Pure Presentation Primitives:**
   Foundational layout primitives such as `<Table>`, `<TableHeader>`, `<TableRow>`, and `<TableCell>` in `packages/core/src/table/Table.tsx` remain Pure Server Components (0 KB client JS). `DataTable` and `useDataTable` form the interactive client layer above them.

---

## 5. Hook API Design: The Structured Slice Pattern

ShinUI avoids verbose "Prop Getter" patterns (`getTableProps`, `getRowProps`) and monolithic flat return objects with naming conflicts. Instead, we use the **Structured Slice Pattern**:

```ts
import { useDataTable } from "@punctul/core/table/data";

const table = useDataTable({
  data,
  columns,
  getRowId: (row) => row.id,
});

// `table.rows` is filtered -> sorted -> paginated.
// Each slice owns one concern and never collides with another:
table.selection.selectedKeys;
table.sorting.sortDescriptors;
table.filtering.debouncedFilter;
table.pagination.currentPage;
table.columnResizing.columnWidths;
table.columnVisibility.visibleColumns;
table.rowExpansion.expandedKeys;
```

The full `UseDataTableReturn` interface is exported from
[`packages/core/src/table/hooks/use-data-table.ts`](../packages/core/src/table/hooks/use-data-table.ts) and
[`@punctul/core/table/data`](../packages/core/src/table/data/index.ts). Keep this example illustrative;
do not copy the full type into docs.

### Benefits of Structured Slices:
- **Clean Intellisense:** Typing `table.sorting.` or `table.selection.` surfaces only relevant methods and state properties.
- **Zero Name Collisions:** Filtering and pagination can both expose reset handlers without collisions.
- **Selective Consumption:** Users building a card grid can extract only `table.rows` and `table.sorting`.

---

## 6. Developer Guidelines

1. **Before creating a hook file:** Evaluate the component against the **Decision Matrix** in Section 2.
2. **If the component wraps native HTML5 APIs:** Do not create a component-specific state hook. Generic platform wrappers such as `useNativeDialog` may still live in `@punctul/primitives/overlay` when several components share them.
3. **If the component handles multi-axis data processing:** Extract a `use-<component>.ts` hook, co-locate it with the component, and export it from the `@punctul/core` subpath.
4. **Isolate unit tests for hooks:** Test headless hooks independently from JSX using `@testing-library/react` (`renderHook`).

---

## 7. Related Documentation

- [Architecture](./architecture.md)
- [Review Gates](./review-gates.md)
- [CSS Naming](./css-naming.md)
- [Theme Tokens](./tokens.md)

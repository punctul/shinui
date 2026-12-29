# Antigravity AI Pair Programming Rules: ShinUI

> **Project:** **ShinUI** — Ultra-lightweight, modern React UI library (React 19+, pure Bun stack, TypeScript 7.0, web platform-first, performance data UI, and headless utility hooks).  
> **Reference documents:** [docs/architecture.md](docs/architecture.md) · [docs/roadmap.md](docs/roadmap.md) · [docs/README.md](docs/README.md).

---

## 1. Non-Negotiable Core Principles

1. **Web Platform First (Zero Bloatware):**
   - Always prioritize native Web APIs (`<dialog>`, Popover API, `<details name="...">`, HTML5 form constraints) before writing or importing JavaScript.
   - **Only ONE external mathematical dependency is permitted:** `@floating-ui/dom` for viewport collision detection.
   - **NEVER install:** Radix Primitives, React Aria full bundle, Zag.js, Recharts, Chart.js, or TanStack Table. All primitives are self-contained within ShinUI micro-primitives.

2. **Server by Default (RSC Split Architecture):**
   - Every component defaults to a **React Server Component (RSC)**.
   - **NEVER** add `'use client'` to the top of static components (`Button`, `Card`, `Badge`, `Accordion`).
   - Split client interactivity into dedicated sub-components or interactive wrappers: for example, `Button` (Server Component supporting `formAction`) and `ButtonInteractive` (client entrypoint at `@punctul/core/button/interactive` with ripple effect).

3. **Pure Bun Stack & TypeScript 7.0 Tooling:**
   - **USE ONLY** `bun` commands (`bun add`, `bun run`, `bun test`, `bunx`). **NEVER** suggest or run `npm`, `yarn`, or `pnpm`.
   - Use **TypeScript 7.0** with native Go compiler: configure `types: ["bun", "react", "react-dom"]` in `tsconfig.json`. Strict mode is always enabled with zero `any`.

4. **Performance Data UI (Large Dataset Optimization):**
   - **VirtualList:** Uses `useVirtualList`, DOM recycling, and CSS `content-visibility: auto`, targeting 60/120 FPS on 100,000+ items.
   - **Data Table:** Built on semantic `<table>`, supporting sticky header/columns via CSS, headless sorting, and virtual scrolling.
   - **Micro-Charts:** Rendered using pure SVG / hardware-accelerated Canvas, styled entirely via CSS variables (`var(--shin-*)`).

5. **Strict Git Rules (Never Auto-Commit or Auto-Push):**
   - **NEVER RUN `git commit` AUTOMATICALLY:** You **MUST NEVER** execute `git commit` on your own initiative after completing tasks or fixing bugs, UNLESS the user explicitly instructs you to do so (for example: _"commit the code"_, _"create a commit"_).
   - **NEVER RUN `git push` AUTOMATICALLY:** Never push code to remote repositories without an explicit directive.
   - After completing a task, limit actions to running tests (`bun test`), type-checking (`bun run typecheck`), building (`bun run build`), and reporting results. Leave the review and commit decision to the user.

6. **Internal Reuse First (Do Not Reinvent the Wheel):**
   - **Always audit the existing codebase before writing code:** Never rewrite logic, helpers, or state management when ShinUI already provides the primitive or token in the monorepo.
   - **Mandatory inheritance from `@punctul/shared` (Zero Proxy Re-export & Direct Primary Import):**
     - **No proxy re-exports:** **NEVER** create or import through proxy files (such as `../utils/cn` or `calendar-utils.ts`). Always use the primary domain subpath import.
     - **Class merging (`cn`):** Always import directly from `@punctul/shared/style`: `import { cn } from "@punctul/shared/style";`.
     - **Keyboard constants (`KEYS`):** Always import from `@punctul/shared/constants`: `import { KEYS } from "@punctul/shared/constants";`. Never hardcode raw string keys (`"Escape"`, `"Enter"`, `"ArrowDown"`).
     - **Mathematical & Chart algorithms:** Always import from `@punctul/shared/math`: `import { clamp, getLinearScale, downsampleLTTB, getMonotoneSplinePath, getPolarCoordinates, getSquarifiedTreemap } from "@punctul/shared/math";`. **NEVER** import from the root `@punctul/shared` barrel in components or primitives.
     - **Date & Calendar helpers:** Always import from `@punctul/shared/date`: `import { getCalendarGrid, formatMonthYear, isSameDay, isDateInRange } from "@punctul/shared/date";`.
     - **DOM & Ref utilities:** Always import from `@punctul/shared/dom`: `import { mergeRefs, isBrowser, getActiveElement } from "@punctul/shared/dom";`.
     - **Search text:** Always fold both sides with `normalizeSearchText` from `@punctul/shared/text` in filters, so `da nang` matches `Đà Nẵng`.
     - **Zero State in `shared`:** `@punctul/shared` contains ONLY pure, stateless JavaScript/TypeScript functions, math, constants, and utilities. **NEVER** place React hooks with state in `@punctul/shared`.
   - **Mandatory inheritance from `@punctul/primitives`:**
     - **Dual state (controlled/uncontrolled):** Always use `useControllableState` (`@punctul/primitives/state`). Never write manual state synchronization effects.
     - **Light dismiss (outside click & Escape):** Always use `useDismiss` (`@punctul/primitives/a11y`) for floating overlays, popovers, and dropdowns.
     - **Keyboard roving focus:** Always use `useRovingFocus` (`@punctul/primitives/a11y`) for menus, listboxes, selects, and tabs.
     - **Dimension measurement:** Use `useMeasure` (`@punctul/primitives/performance`).
     - **Debounce:** Use `useDebounce` (`@punctul/primitives/performance`).
     - **Virtualization:** Use `useVirtualList` (`@punctul/primitives/performance`).
     - **SSR-safe sensors:** Use `useMediaQuery`, `useLocalStorage` (`@punctul/primitives/sensors`).
   - **Mandatory inheritance from `@punctul/tokens` & CSS:**
     - 100% of colors, spacing, border radii, and transitions must reference CSS variables `var(--shin-*)` from `tokens.css`. Never hardcode ad-hoc hex colors or pixel values.

7. **Consumer-App Dogfooding (Docs App First):**
   - The documentation app (`apps/docs`) is ShinUI's public showcase and the reference consumer: if `@punctul/core` ships a component or `@punctul/primitives` ships a hook for a UI need, every consumer app under `apps/**` **must** use it — never re-implement it with raw HTML, `shin-*` class strings, or manual listeners.
   - Banned in `apps/docs/{app,components}`: raw `<button>`/`<dialog>`/`<ul>`/`<ol>`/`<li>`, `overflow-y-auto` scroll containers, `shin-button` class re-implementation, manual `scroll` listeners, direct `localStorage`/`matchMedia` access.
   - Allowed native HTML (no ShinUI equivalent): landmarks (`nav`/`aside`/`main`) and native anchors/`next/link`. Content lists use `<List>`/`<ListItem>` (`@punctul/core/list`). Demos under `apps/docs/content/**` are exempt.
   - Documented exceptions require an inline `// shinui-dogfood: allow …` justification comment. Enforced by `bun run check:dogfood`; full details in [`.agents/rules/07_reuse_existing_primitives.md`](.agents/rules/07_reuse_existing_primitives.md) §5 and [`.agents/rules/04_styling_and_a11y.md`](.agents/rules/04_styling_and_a11y.md) §3.

---

## 2. React 19 Coding Standards & Component Idioms

### 2.1. Server and Client Component Separation (Server by Default)

```tsx
// ✅ Recommended: Server Component by default (0 KB client JS)
// packages/core/src/button/Button.tsx
import { type ComponentProps } from "react";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: "solid" | "soft" | "outline" | "ghost";
  color?: ShinColorProp; // intent: primary, danger, success, …
  density?: "compact" | "default" | "ultra";
}

export function Button({
  className,
  variant = "solid",
  density,
  color,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn("shin-button", className)}
      data-variant={variant}
      data-density={density}
      {...getColorProps(color, style)}
      {...props}
    />
  );
}
```

```tsx
// ❌ Avoid: Indiscriminately adding 'use client' turns components into heavy client bundles
"use client";
export function Button(props) { ... }
```

### 2.2. Modern React 19 Core Idioms

1. **Ref as a Standard Prop (NO `forwardRef`):**
   - React 19 supports `ref` directly as a standard component prop.
   - **NEVER** wrap components in `forwardRef(...)`. Accept `{ ref, ...props }` directly.
2. **Use `RefObject<T>` (NO `MutableRefObject<T>`):**
   - In React 19, `RefObject<T>` is mutable (`current: T`). `MutableRefObject<T>` is **`@deprecated`**.
   - Context definitions and props containing refs **must use `RefObject<HTMLElement | null>`**.
3. **Ref Callback Cleanup Functions:**
   - Support returning cleanup functions from ref callbacks: `ref={(node) => { ... return () => cleanup(); }}`.
4. **Use React 19 `use()` Hook:**
   - Always use `use(Context)` instead of the legacy `useContext(Context)`.
   - Use `use(Promise)` alongside `<Suspense>` to stream asynchronous data.
5. **Actions & Form Handling:**
   - Use `useActionState` instead of deprecated `useFormState`.
   - Use `useOptimistic` for optimistic UI updates.
   - Pass `formAction` and `action` through to native buttons and forms for progressive enhancement.

### 2.3. Banned Legacy APIs

- ❌ **NO `forwardRef(...)`** ➜ Accept `ref` as a direct prop.
- ❌ **NO `MutableRefObject<T>`** ➜ Use `RefObject<T>`.
- ❌ **NO `useContext(Context)`** ➜ Use `use(Context)`.
- ❌ **NO `useFormState(...)`** ➜ Use `useActionState(...)`.
- ❌ **NO `defaultProps`** ➜ Use ES6 default parameters (`{ density = "default" }`).
- ❌ **NO `propTypes`** ➜ Use strict TypeScript interfaces.
- ❌ **NO `cloneElement` with injected props** ➜ Use component composition, render props, or Context.
- ❌ **NO `ReactDOM.render` / `hydrate`** ➜ Use `createRoot` / `hydrateRoot`.
- ❌ **NO `useMemo`/`useCallback` for trivial primitive calculations** ➜ Compute values directly in render body.

### 2.4. Native `<dialog>` & Anchored Floating Popovers

- **`<Modal>`**: Use `useRef<HTMLDialogElement>` and synchronize imperative `.showModal()` / `.close()` with the `open` state. Listen to the native `cancel` event to synchronize `onOpenChange(false)`. The `variant` prop selects a centered dialog or an edge drawer.
- **`<Popover>` & `<DropdownMenu>`**: Use an **anchored floating primitive** pattern combining internal `useDismiss` (outside click and Escape key dismissal) and `@floating-ui/dom` (`autoUpdate` + `computePosition` with `strategy: "absolute" | "fixed"`). This approach ensures:
  1. Popovers stay anchored on the GPU compositor during window scrolling with zero lag or drift.
  2. No race conditions with native `popovertarget` during rapid trigger toggles.
  3. Clean unmounting from the DOM on close (`return null;`), maintaining 0 DOM overhead.
- **`<Accordion>`**: Use native `<details name="...">` with CSS Grid `grid-template-rows: 0fr -> 1fr`. Avoid manual JavaScript array state for accordions unless custom multiselect behavior is explicitly required.

### 2.5. Zero Hydration Mismatch Guarantee

- Never access `window`, `document`, or `localStorage` during initial component render.
- Use `useSyncExternalStore` (React 18/19 standard) for client-only sensors like `useLocalStorage` and `useMediaQuery`.

---

## 3. TypeScript 7.0 & Packaging Conventions (Monorepo)

### 3.1. Strict Type Safety (Zero `any` Policy)

- **Zero `any` allowed under any circumstances.**
- Use `unknown` with type narrowing or type guards: `isRecord(x): x is Record<string, unknown>`.
- Always constrain generics: `<TData extends Record<string, unknown>>`.
- Use `type ComponentProps<"element">` rather than verbose external helper types.

### 3.2. Modern TypeScript Features

- **The `satisfies` Operator:** Use `satisfies` to validate types without widening literal types.
- **NO TypeScript `enum`:** Use **String Literal Unions** (`type Density = "compact" | "default" | "ultra"`) or **`as const` Object Maps** (`export const KEYS = { ... } as const;`).
- **Type-Only Imports:** Use `import type { ComponentProps, RefObject } from "react";` for clean tree-shaking.
- **Immutable Array Methods (ES2023+):** NEVER mutate props arrays with `.sort()`, `.reverse()`, or `.splice()`. Use `.toSorted()`, `.toReversed()`, `.toSpliced()`, and `.with()`.

### 3.3. Base Compiler Config & Subpath Exports

1. **TypeScript Base Config:**
   - Inherit from [tsconfig.base.json](tsconfig.base.json).
   - Explicitly declare types: `"types": ["bun", "react", "react-dom"]`.
2. **Zero Circular Dependencies & No Barrel Bloat:**
   - Packages export granular subpath exports:
     - `@punctul/primitives/state`
     - `@punctul/primitives/performance`
     - `@punctul/core/button`
     - `@punctul/core/table`
     - `@punctul/core/chart`
   - Ensure bundlers can tree-shake 100% of unused code without importing the entire library.

### 3.4. Packaging, Tree-Shaking & Component Integrity Checklist

1. **SideEffects Declaration:**
   - Every package manifest (`package.json`) must explicitly declare `"sideEffects"`:
     - Pure packages (`@punctul/shared`, `@punctul/primitives`): `"sideEffects": false`.
     - Style-bearing packages (`@punctul/tokens`, `@punctul/core`): Declare CSS assets in array (e.g. `["**/*.css", "dist/styles.css"]`).
2. **Dual ESM/CJS & TypeScript Types:**
   - Every subpath export must provide `"import"`, `"require"`, and `"types"`.
3. **Mandatory 6-Step Checklist When Adding/Refactoring Any Component:**
   Whenever a new component or chart is added, or a public component changes:
   - [ ] **1. Generate**: Run `bun run gen`. It rewrites the `exports` map in `packages/core/package.json` and `packages/core/src/styles/index.css` (never edit either by hand), then rebuilds the CLI and docs registries and the agent skill.
   - [ ] **2. Root barrel**: Export the component from `packages/core/src/index.ts`, or list it in `SUBPATH_ONLY` in `scripts/gen-core-manifests.ts`.
   - [ ] **3. CLI ejection**: Run `bun run test:unit:cli`.
   - [ ] **4. Docs Playground & Metadata**: Update the matching `apps/docs/content/<components|hooks>/<slug>/playground.tsx` and `doc.ts` in the same change for every public API, default, visual state, or behavior update. Create the docs entry if it does not exist. Run `bun run --cwd apps/docs build:content-registry` and `bun run check:docs`.
   - [ ] **5. Agent Skill**: Run `bun run build:skill` when a public `doc.ts` changes. `bun run check:skill` (part of `check:docs`) verifies the generated references in `skills/shinui/references/api`; see [docs/agent-skill.md](docs/agent-skill.md).
   - [ ] **6. Composition**: Follow [docs/composition.md](docs/composition.md) — every new visual region needs a `children`/subcomponent/`render*`/`*Slot` escape hatch, and `children` must never be accepted in types while being silently dropped.

---

## 4. Styling Conventions (Tokens & Modern CSS)

1. **Tokens First:**
   - All colors, border radii, and spacing derive from CSS custom properties in `tokens.css`:
     - Surface: `--shin-bg`, `--shin-surface`
     - Typography: `--shin-fg`, `--shin-fg-muted`
     - Accents: `--shin-primary`, `--shin-accent`, `--shin-border`
   - Native dark/light mode support via `:root` and `.dark`.
   - **Layout widths:** Use semantic container tokens (`max-w-page`, `max-w-content`, `max-w-copy`, `max-w-lead`, `max-w-label`). **NEVER** use `max-w-xs/sm/md/lg/xl/2xl/3xl` — Tailwind v4 resolves those names from `--spacing-*` — and avoid numeric or arbitrary `max-w-*` in app code. Enforced by `bun run check:widths`.
   - **Typography & layers:** Use `--shin-text-*`, `--shin-leading-*`, `--shin-tracking-*`, `--shin-weight-*`, and `--shin-z-*` for component CSS. In Tailwind, use the namespaced `text-shin-*`, `leading-shin-*`, and `tracking-shin-*` utilities; default `text-*` stays on Tailwind's scale. Raw literals are rejected by `bun run check:tokens`; only relative/optical values are allowed.

2. **Utility Classes & Namespace:**
   - Always use the helper function `cn(...inputs)` (`clsx`) to join classes. It does not resolve conflicting Tailwind utilities; `className` is layout-only, so conflict resolution is the consumer app's concern.
   - Prefix component classes with `shin-` to avoid conflicts with consuming applications.
   - **Component-first in consumer apps:** `className` on a ShinUI component is layout-only (flex/grid/gap/alignment/size/margin/position). Never use it to override typography, color, surface, radius, shadow, or component padding; use props/composition instead. Do not restate component defaults, and turn a visual recipe repeated 3+ times into a component. Enforced by `bun run check:dogfood`; canonical rules in [`.agents/rules/04_styling_and_a11y.md`](.agents/rules/04_styling_and_a11y.md) §3.

3. **Modern Data-Attribute Hybrid Architecture (Zero Class-String Bloat):**
   - **CSS Class Names** are strictly reserved for **Structural Identity**:
     - Root: `.shin-[component]` (e.g. `.shin-button`, `.shin-card`, `.shin-table`, `.shin-combobox`, `.shin-date-picker`).
     - Sub-elements & Slots: `.shin-[component]-[element]` (e.g. `.shin-button-slot`, `.shin-card-header`, `.shin-card-description`).
     - **NEVER use `-root` suffix:** Use `.shin-combobox`, not `.shin-combobox-root`.
   - **100% Full Semantic Words (No Arbitrary Abbreviations):**
     - Use `.shin-button` (NOT `.shin-btn`), `.shin-radio-group` (NOT `.shin-radiogroup`), `.shin-date-picker` (NOT `.shin-datepicker`).
     - Standardize all description slots to `.shin-*-description` (NOT `desc`).
   - **Variants, Density, Orientation & States via Attributes:**
     - Visual Variants: `[data-variant="..."]` (e.g. `.shin-button[data-variant="solid"]`; semantic intent goes through the `color` prop / `[data-color="..."]`, never a variant).
     - Density Scales: `[data-density="compact | default | ultra"]`.
     - Orientations: `[data-orientation="horizontal | vertical"]`.
     - Behavioral Flags: `[data-icon-only="true"]`, `[data-interactive="true"]`, `[data-sticky-header="true"]`.
     - States: Standard WAI-ARIA & HTML5 first (`:disabled`, `[aria-disabled="true"]`, `[aria-selected="true"]`, `[aria-invalid="true"]`) combined with `[data-state="..."]`.
   - **Banned CSS Patterns:**
     - ❌ **NO `!important`** under any circumstance in library stylesheets.
     - ❌ **NO dynamic class concatenation for states** (`shin-*-selected`, `shin-*-active`). Query via attribute selectors.
     - ❌ **NO non-standard density values** (`comfortable` is banned; only `compact`, `default`, `ultra`).
   - **Reference Specification:** [docs/css-naming.md](docs/css-naming.md).

---

## 5. Performance Data UI Guidelines (List, Table, Chart)

1. **Virtualized List (`<VirtualList />`):**
   - Render only DOM nodes matching the viewport height + overscan buffer (~3–5 items).
   - Dynamically measured item heights must be cached via `ResizeObserver` (`useMeasure`).
   - Apply CSS `content-visibility: auto` and `contain-intrinsic-size` to large scrolling containers.
2. **Data Table (`<DataTable />`):**
   - Preserve semantic `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<td>` markup.
   - Freeze columns/headers using CSS `position: sticky`.
   - Sorting algorithms must be stable and never mutate the source array.
3. **Micro-Charts (`<Chart />`, `<Sparkline />`):**
   - Draw pure SVG (`<path>`, `<rect>`, `<circle>`) or hardware-accelerated Canvas.
   - Never import third-party chart libraries (Recharts, D3 full bundle).

---

## 6. Definition of Done (Quality Gates)

Before considering any task or feature complete:

1. **Type Check:** Run `bun run typecheck` with zero errors.
2. **Unit Tests:** Run `bun run test:unit` and ensure 100% of tests pass.
3. **Lint, Build & Gates:** Run `bun run lint`, `bun run build`, then `bun run check` (every repository gate) cleanly.
4. **Docs:** If architecture, commands, package boundaries, or documented behavior changed, update `docs/` and run `bun run check:docs`.
5. **Accessibility (a11y):**
   - All buttons, popovers, and dialogs provide correct `aria-*` attributes.
   - Full keyboard navigation (`Tab`, `Escape`, `Enter`, `Space`, `Arrow keys`) functions cleanly.
6. **E2E (docs app):**
   - Run the smallest Playwright scope that covers the change during iteration: `test:e2e:smoke`, `test:e2e:a11y`, `test:e2e:interactions`, or `test:e2e:perf` with `-g` for affected routes/components.
   - Run full `bun run test:e2e` before merging broad docs-shell/navigation/routing/token changes, or before a release.
   - Full a11y is the highest-resource local check; never run the full suite after every edit.

---

## 7. Git Workflow & Repository Safety

1. **No Automatic Commits:**
   - Keep all changes on the local filesystem so the user can inspect diffs via `git diff`.
   - Only commit when the user explicitly requests it.
2. **No Automatic Pushing:**
   - Never run `git push` unless given direct, explicit instruction.
3. **Keep the Repository Clean:**
   - Never add build artifacts (`dist/`, `.next/`), compiler cache (`*.tsbuildinfo`), or dependency directories (`node_modules/`, `.bun/`) to Git.

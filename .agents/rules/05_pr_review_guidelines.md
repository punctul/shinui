# Rule 05: Pull Request Review Guidelines & Quality Gates

This guide is mandatory for Antigravity AI agents and human reviewers evaluating, reviewing, and approving pull requests across **ShinUI**. Every PR must strictly satisfy our code quality benchmarks, performance targets, and Internal Reuse First mandate.

---

## 1. The Seven Comprehensive Review Gates

Every PR may only be merged after passing all seven quality gates:

```
[PR Submitted]
       │
       ▼
┌─────────────────────────────────┐
│ Gate 1: Dependencies & Exports  │ ──❌ BLOCK: Unapproved dependency or monolithic barrel
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
┌─────────────────────────────────┐
│ Gate 2: RSC & Server Boundaries │ ──❌ BLOCK: Leaked 'use client', hydration mismatch, broken formAction
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
┌─────────────────────────────────┐
│ Gate 3: Internal Reuse First    │ ──❌ BLOCK: Reinventing primitives/helpers, hardcoded styles/tokens
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
┌─────────────────────────────────┐
│ Gate 4: Code Quality & Patterns │ ──❌ BLOCK: Boolean prop proliferation, effect abuse, memory leaks
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
┌─────────────────────────────────┐
│ Gate 5: Performance & Math      │ ──❌ BLOCK: Layout thrashing, re-render loop, O(N²), missing downsampling
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
┌─────────────────────────────────┐
│ Gate 6: Web Platform & A11y     │ ──❌ BLOCK: Heavy JS over native dialog/popover, missing keyboard nav
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
┌─────────────────────────────────┐
│ Gate 7: Strict TS 7 & Bun Test  │ ──❌ BLOCK: 'any' type introduced, type errors, failing tests
└─────────────────────────────────┘
       │ ✅ PASS
       ▼
   [READY TO MERGE]
```

---

## 2. Gate Verification Details

### GATE 1: Dependency Control & Tree-Shaking Discipline (CRITICAL)
- [ ] **External Dependency Check:**
  - Are any new packages added to `dependencies` in `package.json`?
  - **Hard rule:** Only `@floating-ui/dom` (~3 KB) is permitted for anchored floating coordinate computation. Any other external UI, chart, or virtualizer package (Radix, React Aria, Zag, Recharts, D3, TanStack Table) is **IMMEDIATELY REJECTED**.
- [ ] **RSC & Tree-Shaking Verification:**
  - Static Server Components must add `0 KB` client JavaScript.
  - The docs app's per-import measurements are informational and are not a CI threshold.
- [ ] **Tree-shaking & Subpath Exports:**
  - No monolithic barrel files that compromise tree-shaking.
  - Explicit subpath exports configured in `package.json`: `./button`, `./dialog`, `./table`, `./chart`.

---

### GATE 2: RSC Architecture & React 19 Boundaries (CRITICAL)
- [ ] **`'use client'` Placement:**
  - Is `'use client'` placed on static presentation components? (`Button`, `Card`, `Badge`, `Table` layout, `Switch` base). If so, **remove it immediately and enforce Server-first**.
  - Does the PR follow the interactive split pattern (a dedicated client entrypoint such as `@punctul/core/button/interactive`) for client-only ripple, audio, or spring animations?
- [ ] **React 19 Ref API Standards:**
  - **BAN `forwardRef(...)`:** `ref` is a standard prop passed directly to components in React 19. Any usage of `forwardRef` will block approval.
  - **BAN `MutableRefObject<T>`:** Deprecated in React 19. Always use `RefObject<T>` for both DOM nodes and mutable container values.
  - **Ref Callback Cleanup:** Prefer returning cleanup callbacks directly from refs `ref={(node) => () => cleanup()}` instead of auxiliary effects.
- [ ] **Modern React 19 Hooks:**
  - **Mandatory `use(Context)`:** Completely replaces legacy `useContext(Context)` to support conditional reads and optimize reconciliation.
  - **Preserve React 19 Form Actions:** Form and button elements must pass through `formAction`, `type="submit"`, and integrate with `useActionState` (ban deprecated `useFormState`).
  - Use `useOptimistic` when building client interactions that require instant visual feedback.
- [ ] **Eliminate Banned Legacy APIs:**
  - Ban `defaultProps` (use ES6 default parameter values).
  - Ban `propTypes` (use strict TypeScript interfaces).
  - Ban `cloneElement` with implicit prop injection (use compound components or render props).
  - Ban `ReactDOM.render` and `ReactDOM.hydrate` (use `createRoot` or React 19 server streams).
- [ ] **Zero Hydration Mismatch Guarantee:**
  - Are `window`, `document`, `localStorage`, or `matchMedia` inspected during initial render execution?
  - Always use `useSyncExternalStore` for browser sensors and storage (`useMediaQuery`, `useLocalStorage`).

---

### GATE 3: Internal Reuse First (CRITICAL)
*Strictly follow [Rule 07](./07_reuse_existing_primitives.md). Reviewers must verify all four monorepo layers before approving new code:*

- [ ] **Layer 1 — Design Tokens (`@punctul/tokens`):**
  - 100% of colors, spacing, border radii, transitions, and shadows must reference CSS variables `var(--shin-*)` from `tokens.css`.
  - **NEVER** hardcode hex colors (`#1e293b`), rgb, or ad-hoc pixel values (`borderRadius: "8px"`).
  - Merge classes using `cn(...)` from `@punctul/shared/style`. It is a `clsx`-only class joiner; Tailwind conflict resolution is the consumer app's concern.
- [ ] **Layer 2 — Headless Primitives (`@punctul/primitives`):**
  - **Dual State (Controlled/Uncontrolled):** Must use `useControllableState` (`@punctul/primitives/state`). Never synchronize state with props manually inside `useEffect`.
  - **Light Dismiss (Click Outside & Escape):** Must use `useDismiss` (`@punctul/primitives/a11y`) for all floating overlays, popovers, and dropdowns. Never attach manual pointer listeners to `document`.
  - **Roving Focus Navigation:** Must use `useRovingFocus` (`@punctul/primitives/a11y`) for menus, listboxes, selects, and tabs. Never write manual switch/case focus trackers.
  - **Element Measurement:** Must use `useMeasure` (`@punctul/primitives/performance`) with the shared `ResizeObserver` singleton. Never call `getBoundingClientRect()` inside render bodies or hot scroll paths.
  - **Virtualization:** Must use `useVirtualList` (`@punctul/primitives/performance`) for large lists or tables.
  - **Debounce:** Must use `useDebounce` (`@punctul/primitives/performance`) for search inputs and scroll/resize handlers. Throttling is not exposed as a public hook; use a rAF/ref-based local helper only when a component genuinely needs leading-edge throttling.
  - **Viewport Visibility:** Must use `useIntersectionObserver` (`@punctul/primitives/performance`) for lazy loading or scroll-triggered animations.
  - **SSR-Safe Sensors:** Must use `useMediaQuery` and `useLocalStorage` (`@punctul/primitives/sensors`).
- [ ] **Layer 3 — Shared Math, DOM & Constants (`@punctul/shared`):**
  - **Math & Chart Algorithms:** Reuse functions from `@punctul/shared/math`:
    - `getLinearScale`: Maps data domains to pixel coordinates.
    - `downsampleLTTB`: Downsamples high-frequency time series data while preserving extrema.
    - `getMonotoneSplinePath`, `getLinearPath`: Generates smooth or linear SVG paths.
    - `findClosestIndexBinary`: Finds nearest hover coordinates in $O(\log N)$ time.
    - `clamp`, `inRange`: Bounded value helpers from `@punctul/shared/math/range.ts`.
  - **DOM & Ref Helpers:** Must use `mergeRefs` (`@punctul/shared/dom`) when combining multiple refs; use `isBrowser` for SSR-safe environment detection.
  - **Shared Constants:** Must use `@punctul/shared/constants`:
    - `KEYS`: `Escape`, `Enter`, `Space`, `ArrowDown`, `ArrowUp`,... (prevents raw string typos).
    - `TIMING`: Standardizes animation durations and debounce thresholds (`TransitionDefault`, `IdleActivityThrottle`, `CopyFeedbackTimeout`).
- [ ] **Layer 4 — Component Primitives (`@punctul/core`):**
  - Chart components (`AreaChart`, `LineChart`, `BarChart`, `DonutChart`) must share `useChartLayout`, `useChartInteraction`, and `ChartTooltip`.
  - **Consumer apps — component-first styling:** `className` on a ShinUI component is layout-only. Reject PRs that override typography, color, surface, radius, shadow, or Card padding, restate component defaults, or copy a visual recipe 3+ times instead of using or adding a component. Enforced by `bun run check:dogfood`; see [Rule 04](./04_styling_and_a11y.md) §3.

---

### GATE 4: Code Quality & Architecture (HIGH)
- [ ] **Composition Over Boolean Prop Proliferation:**
  - **Avoid the anti-pattern:** Adding endless boolean flags (`isSearchable`, `isSortable`, `hasClearButton`, `showFooter`, `bordered`, `withIcon`, `isLoading`) creates rigid monolithic components.
  - **Standard:** Use **Compound Components** (`Table.Header`, `Table.Row`, `DropdownMenu.Item`, `Modal.Title`) or composition via `children` and explicit slots.
- [ ] **Explicit Variants Over Mode Conditionals:**
  - Create distinct variants instead of complex branching conditionals (`isSimple ? ... : isCompact ? ...`). Example: `Button` vs. `ButtonInteractive`, `LineChart` vs. `Sparkline`.
- [ ] **Clean React 19 Practices:**
  - **No `forwardRef`:** React 19 accepts `ref` as a normal prop. Remove unnecessary `forwardRef(...)` wrappers.
  - **Ban `MutableRefObject<T>`:** Never declare `MutableRefObject` types. Always use `RefObject<T>`.
  - **Use `use()` instead of `useContext`:** Use React 19 `use(Context)` for conditional reads when needed.
  - **No `useEffect` for Derived State:** Never store derived state in `useState` and synchronize it via `useEffect`. Compute values directly in the render body.
  - **No Nested Component Definitions:** Never define child components inside a parent component body.
  - **Functional State Updates:** Use `setState(prev => ...)` when updating based on previous state to avoid stale closures in callbacks and timers.
  - **Lazy State Initialization:** Use `useState(() => expensiveInit())` instead of `useState(expensiveInit())` to avoid re-evaluating expensive logic on every render cycle.
- [ ] **TypeScript 7.0 Type Design Discipline:**
  - **Type-Only Imports:** Use `import type { ... }` or `import { type SomeType, someValue }` so the compiler strips them from runtime JavaScript output.
  - **Ban TypeScript `enum`:** Use String Literal Unions (`type Status = "idle" | "loading"`) or `as const` object maps (`const STATUS = { ... } as const; type Status = (typeof STATUS)[keyof typeof STATUS]`).
  - **Use `satisfies`:** Validate configs, tokens, and color maps with `satisfies` to guarantee type safety without widening literal types.
- [ ] **Lifecycle Management & Zero Memory Leaks:**
  - Every `useEffect` attaching event listeners (`addEventListener`), timers (`setTimeout`, `setInterval`), `requestAnimationFrame`, or observers (`ResizeObserver`, `IntersectionObserver`) **must** return an explicit cleanup function `return () => ...`.
  - Asynchronous fetch operations must be cancelable via `AbortController` or cancellation flags upon unmount.
- [ ] **Single Responsibility & Interface Design:**
  - Separate pure math and business logic (pure TypeScript, 100% testable without React DOM) from presentation components (markup and bindings).
  - Explicit prop interfaces extending `type ComponentProps<"element">`, with JSDoc documentation on public APIs.

---

### GATE 5: Performance Optimization & Math (HIGH)
- [ ] **Re-render Optimization:**
  - **Hoist Static References:** Move static objects, empty fallback arrays, default configs (`DEFAULT_PADDING`), and regex patterns to module scope to preserve stable object identity.
  - **Subscribe to Derived Booleans:** Subscribe to derived booleans instead of raw changing numbers (e.g., `const isOverLimit = count > 100` rather than passing the high-frequency `count` to a child that only needs the boundary state).
  - **Judicious `useMemo` / `useCallback` Usage:** Use them only when dependencies prevent expensive recalculations. Never wrap trivial expressions (`a + b`, short strings).
  - **`useRef` for Transient State:** Use refs for high-frequency variables that do not trigger visual updates (pointer coordinates, drag deltas, timestamps).
- [ ] **Eliminate Layout Thrashing:**
  - **NEVER** interleave DOM reads (`offsetWidth`, `getBoundingClientRect()`, `scrollTop`) and writes (`style.width = ...`) in render loops or scroll listeners.
  - Batch layout measurements or delegate them to `useMeasure` backed by the shared `ResizeObserver` singleton.
- [ ] **SVG & Micro-Chart Optimization:**
  - **Coordinate Precision:** Round SVG path coordinates to 1 or 2 decimal places (`toFixed(1)` / `toFixed(2)`) to prevent megabyte-scale path strings from stalling the DOM parser.
  - **Hardware-Accelerated Containers:** Animate chart containers via CSS `transform: translate3d(...)` rather than mutating individual SVG point attributes.
  - **Instant Theme Switching:** Point all SVG `stroke` and `fill` colors to `var(--shin-*)` so theme updates apply instantly without JavaScript re-renders.
- [ ] **Large Dataset & Virtualization Optimization:**
  - Apply CSS `content-visibility: auto` and `contain-intrinsic-size` to large scrollable containers.
  - Enable virtual scrolling (`useVirtualList`) when datasets exceed 500 items. Maintain a compact `overscan` buffer (3–5 items).
- [ ] **Algorithmic & Math Efficiency:**
  - **Time Complexity:** Eliminate nested $O(N^2)$ loops in render bodies and data formatters.
  - **Single-Pass Processing:** Combine sequential `.filter().map().filter()` chains into a single loop or use `reduce` / `flatMap` when handling large datasets.
  - **$O(1)$ Lookups via Set & Map:** Convert ID arrays to `Set` or `Map` instances for repeated lookups instead of calling $O(N)$ `.find()` or `.includes()` inside item render loops.
  - **Binary Search Hover Coordinates:** Use binary search `findClosestIndexBinary` ($O(\log N)$) to resolve hover data points instead of scanning arrays linearly $O(N)$.
  - **Downsampling:** Large time series datasets must pass through `downsampleLTTB` with reasonable limits (`maxPoints <= 500`). Never render tens of thousands of SVG points simultaneously.
  - **Immutable Array Transformations:** Use `.toSorted()`, `.toReversed()`, or copy arrays before sorting. Never mutate input prop arrays with `.sort()` or `.splice()`.

---

### GATE 6: Web Platform & Accessibility (HIGH)
- [ ] **Prioritize Native Web APIs:**
  - Does the modal use native `<dialog>` with imperative `.showModal()` / `.close()` and listen to the `cancel` event?
  - Does the anchored popover stick synchronously to the trigger with `useDismiss` and `@floating-ui/dom`?
  - Does the accordion use native `<details name="...">` with CSS Grid animation (`grid-template-rows: 0fr -> 1fr`)?
- [ ] **WCAG 2.1 Level AA Keyboard Navigation:**
  - `Escape`: Closes overlays immediately and synchronizes state.
  - `Tab`: Traps focus properly inside active modal dialogs.
  - `Arrow keys`: Navigates items in dropdowns, listboxes, and tabs via `useRovingFocus`.
- [ ] **Semantic HTML & ARIA:**
  - Use proper semantic elements (`<button>`, `<table>`, `<dialog>`) instead of clickable `<div>` wrappers.
  - Provide required `aria-expanded`, `aria-controls`, `aria-label`, and `aria-selected` attributes.

---

### GATE 7: Strict TypeScript 7 & Bun Test Suite (HIGH)
- [ ] **TypeScript 7.0 Type Safety:**
  - Are any `any` types present? If so, **replace them with generic constraints `<TData extends Record<string, unknown>>` or `unknown` with type guards**.
  - **Ban TypeScript `enum`:** Replace all enums with String Literal Unions or `as const` object maps.
  - **Ban `MutableRefObject<T>`:** Never let deprecated ref types slip through.
  - **Type-Only Imports:** Use `import type { ... }` or `import { type T, fn }` consistently.
  - Verify that `bun run typecheck` passes with zero warnings or errors.
  - Explicit `"types": ["bun", "react", "react-dom"]` configured in `tsconfig.json`.
- [ ] **Automated Testing with Bun:**
  - Does `bun test` pass with 100% success?
  - Do new hooks and components include unit tests covering edge cases (empty states, unmount cleanup, keyboard interaction, controlled vs. uncontrolled modes)?
- [ ] **Playwright E2E Scope (docs app):**
  - During iteration and before committing a docs change, run only the targeted specs for the changed routes/components: `test:e2e:smoke`, `test:e2e:a11y`, `test:e2e:interactions`, or `test:e2e:perf` with `-g`.
  - Run the full `bun run test:e2e` before merging broad docs-shell/navigation/routing/token changes, or before a release.
  - Full a11y is the highest-resource local check because it hydrates every documented page and runs axe across the DOM. Do not run it after every edit.
  - Visual regression remains opt-in (`test:e2e:visual`) and is required only for intentional visual changes.
- [ ] **Docs Playground & Metadata Sync:**
  - Does every public component change update both `apps/docs/content/components/<slug>/playground.tsx` and `doc.ts` in the same change?
  - Run `bun run --cwd apps/docs build:content-registry`, then `bun run build:skill`, and `bun run check:docs`; docs and the generated Agent Skill cannot drift from the shipped API.
- [ ] **CLI Toolchain & Lockfiles:**
  - No redundant lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`). Maintain only `bun.lock`.
  - All operations run via `bun`.

---

## 3. Review Comment Templates

Reviewers can copy and adapt these standard feedback templates when identifying violations:

### 1. Re-implementing existing primitives (Violates Internal Reuse First):
> 🚫 **Violates Rule 07 (Internal Reuse First):** This code reimplements `{feature_name}` from scratch. ShinUI already provides a battle-tested and optimized primitive for this:
> - Replace this implementation with `{hook_or_utility_name}` from `{package_subpath}`.
> - See documentation in [.agents/rules/07_reuse_existing_primitives.md](./07_reuse_existing_primitives.md).

### 2. Boolean prop proliferation (Violates Composition Pattern):
> ⚠️ **Refactoring Required: Adopt Composition Patterns:** This component introduces too many boolean flags (`{boolean_props}`). This expands the API surface and makes future maintenance fragile.
> - Convert this to **Compound Components** (e.g., `<{Component}.{SubComponent}>`) or compose using `children` and slots as described in the architecture guidelines.

### 3. Leaked `'use client'`:
> ⚠️ **RSC Architecture Correction Required:** `{Component_Name}` is entirely static presentation. Remove the `'use client'` directive from the top of the file so it remains a pure React Server Component (0 KB client JS). If you need interactive ripple or audio feedback, extract a client island in a dedicated entrypoint (for example `@punctul/core/button/interactive`) following [Rule 01](./01_rsc_and_react19.md).

### 4. Layout thrashing or wasteful re-renders:
> 🛑 **Performance Warning (Layout Thrashing / Unnecessary Re-renders):**
> - Direct DOM coordinate queries (`offsetWidth`/`getBoundingClientRect`) detected in a render loop or scroll listener. Delegate measurement to `useMeasure` backed by the shared `ResizeObserver` singleton.
> - Move static objects and regex patterns (`{variable_names}`) outside the component scope to keep referential equality stable across renders.

### 5. $O(N^2)$ algorithm or missing math optimization:
> ⚡ **Algorithm Optimization Required:**
> - Nested loops with $O(N^2)$ complexity or redundant multi-pass chaining (`.filter().map().filter()`) detected. Combine this into a single pass or use `Map`/`Set` for $O(1)$ lookups.
> - For large datasets, downsample coordinates using `downsampleLTTB` from `@punctul/shared/math` to limit rendered SVG points to 500 or fewer.

### 6. Missing lifecycle cleanup (Memory leak risk):
> 🚨 **Memory Leak Risk:** This hook or component registers an event listener or timer (`{event_or_timer}`) without returning a cleanup function in `useEffect`. Add `return () => ...` to clean up listeners, timers, or observers when the component unmounts.

### 7. Hardcoded design tokens:
> 🎨 **Design Tokens Violation:** Hardcoded style value detected: `{hardcoded_value}`. All colors, spacing, and border radii must reference CSS variables `var(--shin-*)` from `@punctul/tokens` and use `cn(...)` to ensure seamless dark and light mode support.

### 8. `any` type usage:
> 🛑 **TypeScript 7 Type Safety Violation:** ShinUI prohibits `any`. Replace this with a constrained generic (e.g., `<TData extends Record<string, unknown>>`) or `unknown` with a type guard.

### 9. Using `MutableRefObject` or `forwardRef`:
> 🛑 **React 19 Ref API Violation:**
> - `MutableRefObject<T>` is `@deprecated` in React 19. Replace with `RefObject<T>` from `react`.
> - `forwardRef(...)` is obsolete. React 19 accepts `ref` as a standard prop (`export function Component({ ref, ...props }: ComponentProps)`). Remove the `forwardRef` wrapper.

### 10. Using `useContext` or `useFormState`:
> ⚠️ **Modernize Hook to React 19 Standards:**
> - Replace `useContext(Context)` with `use(Context)` to support conditional reads and optimize tree reconciliation.
> - `useFormState` is deprecated. Migrate to `useActionState` paired with native `formAction`.

### 11. Using TypeScript `enum`:
> 🚫 **TypeScript 7.0 Standard Violation (No `enum`):**
> - TypeScript `enum` introduces unnecessary runtime JavaScript and complicates tree-shaking.
> - Replace with a **String Literal Union** (`type Status = "idle" | "loading" | "success" | "error"`) or an `as const` object map (`const STATUS = { ... } as const; type Status = (typeof STATUS)[keyof typeof STATUS]`).

### 12. Missing type-only imports (`import type`):
> 🧹 **Optimize Tree-Shaking with Type-Only Imports:**
> - Use `import type { ... }` or `import { type RefObject, use }` so the compiler strips all type annotations from runtime JavaScript bundles.

---

## 4. PR Review Sign-Off Matrix

Complete this verification checklist before approving and merging any Pull Request:

| # | Quality Gate | Primary Verification | Severity | Status |
| :---: | :--- | :--- | :---: | :---: |
| 1 | **Bundle & Dependencies** | Only `@floating-ui/dom`; static server components 0 KB client JS; subpath growth justified (no numeric gate in v0.1.x) | **CRITICAL** | `[PASS / BLOCK]` |
| 2 | **RSC & Boundaries** | Server-first; ban `forwardRef` & `MutableRefObject`; use `use()`; 0 hydration mismatch | **CRITICAL** | `[PASS / BLOCK]` |
| 3 | **Internal Reuse First** | 100% reuse of primitives, shared math/dom/constants & tokens | **CRITICAL** | `[PASS / BLOCK]` |
| 4 | **Code Quality & Architecture**| Composition over boolean props; clean React 19; `satisfies`; zero memory leaks | **HIGH** | `[PASS / BLOCK]` |
| 5 | **Performance & Math** | No layout thrashing; immutable arrays; single-pass/Set/Map; LTTB downsampling | **HIGH** | `[PASS / BLOCK]` |
| 6 | **Web Platform & A11y** | Native APIs (`<dialog>`, popover); WCAG 2.1 AA keyboard navigation | **HIGH** | `[PASS / BLOCK]` |
| 7 | **TypeScript 7 & Tests** | 0 `any`; no `enum`; `import type`; 100% test pass on `bun test`; clean build | **HIGH** | `[PASS / BLOCK]` |

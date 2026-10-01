# Technical Architecture Evaluation: ShinUI (Ultra-Lightweight Modern React UI Library)

> **Type:** Report · **Status:** Frozen
> **Snapshot:** v0.1.0-beta (2026-10-01) · **Commit:** 99e94df
> **Owner:** @shinui/maintainers · **Last reviewed:** 2026-10-21
> **Applies to:** v0.1.x
> **Scope:** competitive positioning, technical rationale, risk matrix
> **Normative rules:** [Architecture](../architecture.md) · [Review Gates](../review-gates.md)

> **Historical snapshot.** This evaluation reflects the 2026-10-01 baseline. Package
> inventory, entrypoints, and implementation details may have changed. Use
> [Architecture](../architecture.md) for current normative guidance.

This document provides a technical evaluation and architectural critique of the baseline specification ([Architecture](../architecture.md)), updated for ShinUI's core focus: **High-Performance Data UI (List, Table, Chart) and a Comprehensive Utility Hooks Ecosystem**.

---

## 1. Product Positioning & Strategic Overview

ShinUI is built upon four foundational architectural pillars:
1. **Platform-First Over JS Polyfills:** Maximize modern Web Platform APIs (`<dialog>`, Popover API, `<details name="...">`, HTML5 form constraints) instead of loading tens of kilobytes of JavaScript polyfills.
2. **Minimal External Dependencies:** Rely solely on `@floating-ui/dom` (~3 KB) for viewport collision detection and coordinate calculation. Never install Radix Primitives, the full React Aria bundle, or heavy charting/table packages (Recharts, Chart.js, TanStack Table).
3. **RSC Split Architecture (Server-by-Default):** Render pure HTML/CSS on the server by default (React Server Components), isolating client interactions and effects into explicit opt-in boundaries (`ButtonInteractive.tsx` or client hooks).
4. **High-Performance Data UI & Comprehensive Hooks:** Deliver high-throughput data components (Virtualized List handling 100,000+ items, High-Performance Data Table with headless sorting/filtering/pinning, Hardware-accelerated Micro-Charts under 4 KB) alongside a cohesive suite of utility hooks for performance, sensors, and state.

### Competitive Positioning Matrix

| Criterion | HeroUI (NextUI) | shadcn/ui | **ShinUI** | Competitive Advantage |
| :--- | :--- | :--- | :--- | :--- |
| **Runtime Dependencies** | Heavy React Aria dependency (~80–120 KB JS) | Heavy Radix Primitives dependency | **In-house Micro-Primitives + Web Native** | **Decisive:** Immune to upstream breaking changes; ultra-compact core bundle (< 12 KB). |
| **RSC Compatibility** | 100% `'use client'` | Primarily `'use client'` | **Explicit Server / Client Split** | **Superior:** Slashes Total Blocking Time (TBT) and client JS payloads in Next.js, Remix, and TanStack Start. |
| **High-Volume Data UI** | No built-in virtualizer; heavy tables | Requires TanStack Table + React Window | **Built-in Virtual List, Data Table & Micro-Charts** | **Substantial:** Fully solves data-dense SaaS dashboards without bundle inflation. |
| **Hooks Ecosystem** | Minimal; coupled to React Aria | None (delegated to external npm packages) | **Standardized Suite (A11y, Performance, Sensors)** | **Comprehensive:** `useVirtualList`, `useIntersectionObserver`, `useMeasure`, `useDebounce`, `useControllableState`. |
| **Charts** | None | Recharts (~300 KB+ with heavy D3 dependencies) | **Native SVG/Canvas Micro-Charts (< 4 KB)** | **Breakthrough:** Sparkline, Bar, Line, Area, and Donut charts themed directly via CSS variables without JS re-rendering. |
| **Compiler & Tooling** | TS 5.x (Node runtime) | TS 5.x (Node runtime) | **TypeScript 7.0 + Bun Toolchain** | **Velocity:** 8x–12x faster compilation and `.d.ts` emission with minimal memory overhead. |

---

## 2. Technical Evaluation & Engineering Solutions

### 2.1. Native `<dialog>` vs. React 19 Hydration & Lifecycle

**The Challenge:**
- While HTML `<dialog>` accepts an `open` attribute, setting `<dialog open>` renders it as a **non-modal** element. It will not enter the browser's Top Layer, lacks the native `::backdrop` overlay, fails to lock page scroll, and skips automatic focus trapping.
- Entering the true Top Layer requires calling the imperative `.showModal()` method, and dismissing requires `.close()`.
- When users press `Escape`, the browser dismisses the dialog natively and fires `cancel` and `close` events. If React manages an `open` state flag, React's internal state risks falling out of sync with the underlying DOM.

**ShinUI Solution:**
- Implement `<Dialog>` using a **Synchronized Ref Controller**:
  ```tsx
  const dialogRef = useRef<HTMLDialogElement>(null);
  
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);
  ```
- Listen to native `cancel` and `close` events to synchronize state back to `onOpenChange(false)`.
- Support backdrop blur and smooth transitions using modern CSS `@starting-style`.

---

### 2.2. Native Popover API & `@floating-ui/dom`

**The Challenge:**
- The native Popover API (`popover="auto"`) provides Top Layer elevation, outside click-to-dismiss (light dismiss), and `Escape` key handling natively without custom JavaScript listeners.
- However, native **CSS Anchor Positioning** (`anchor-name`, `position-anchor`) is still solidifying across browser engines (Safari baseline maturation).

**ShinUI Solution:**
- Combine `popover="auto"` with `@floating-ui/dom` (~2.5 KB) to calculate floating coordinates dynamically on open and bind them to CSS custom properties:
  ```css
  [popover] {
    position: fixed;
    margin: 0;
    top: var(--popover-y, 0px);
    left: var(--popover-x, 0px);
  }
  ```
- Eliminates the need for manual React Portals and bulky focus-scope polyfills.

---

### 2.3. Accordion via `<details name="...">` + CSS Grid Animation

- HTML5 supports the native `name` attribute on `<details>` elements (e.g., `<details name="faq">`). When multiple `<details>` elements share a `name`, the browser coordinates mutual exclusivity automatically with zero JavaScript.
- Smooth expansion animations are achieved purely with CSS Grid (`grid-template-rows: 0fr -> 1fr`).
- **Result:** Accordion remains a 100% React Server Component (RSC), delivering 0 KB of client JavaScript.

---

### 2.4. RSC Split Pattern: Server-First vs. Client Interactivity

- Baseline `Button`: Pure Server Component rendering `<button>` or `<a>`, supporting React 19 `formAction` natively.
- `ButtonInteractive`: Client component wrapper loaded only when consumers require ripple effects, audio triggers, or spring animations.

---

### 2.5. Performance UI (List, Table, Chart) & Utility Hooks

#### A. Virtualized & High-Performance List (`<VirtualList />` & `useVirtualList`)
- **Real-World Problem:** Rendering datasets between 1,000 and 100,000 items (activity feeds, log consoles, directories) causes DOM bloat, frame drops, and browser memory exhaustion. Libraries like `react-window` and `tanstack-virtual` often introduce substantial abstraction overhead.
- **ShinUI Solution:**
  - Lightweight hook **`useVirtualList`** (< 2 KB): Computes visible viewport slices dynamically based on `scrollTop` and row heights, rendering only visible elements plus a compact overscan buffer.
  - Leverages modern CSS: `content-visibility: auto` and `contain-intrinsic-size` allow the browser layout engine to skip offscreen paint steps, sustaining 120 FPS scrolling.
  - Supports horizontal and vertical scrolling with dynamic height caching via `useMeasure` (`ResizeObserver`).

#### B. High-Performance Data Table (`<Table />`, `<DataTable />`)
- **Real-World Problem:** TanStack Table is versatile but carries significant bundle weight and boilerplate configuration. Traditional UI table components suffer from heavy DOM overhead.
- **ShinUI Solution:**
  - Semantic markup: Structured on native `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>`.
  - Built-in features:
    - **Sticky Headers & Pinned Columns** via CSS `position: sticky`.
    - **Headless Sorting & Filtering:** Multi-column sorting and filtering powered by immutable algorithms.
    - **Virtual Scroll Integration:** Direct pairing with `useVirtualList` to render tens of thousands of rows smoothly.
    - **Column Resizing:** Smooth pointer-capture width adjustments.

#### C. Hardware-Accelerated Micro-Chart Primitives (`<Chart />`, `<Sparkline />`)
- **Real-World Problem:** Most dashboards only need trend lines, revenue summaries, and conversion percentages, yet projects frequently import Recharts or Chart.js packages weighing 300 KB to 800 KB.
- **ShinUI Solution:**
  - In-house **Micro-Charts suite built with pure SVG/Canvas** (< 4 KB):
    - **`<Sparkline />`**: Crisp inline trend visualization for tables and KPI cards.
    - **`<BarChart />`**: Clean column charts with smooth hover tooltips.
    - **`<LineChart />` & `<AreaChart />`**: Smooth spline curves and gradient polygons calculated via optimized mathematical paths.
    - **`<DonutChart />`**: Pure SVG `stroke-dasharray` circles animated with CSS.
  - Themed directly via CSS variables (`var(--shin-primary)`, `var(--shin-accent)`), adapting to dark and light modes with zero JavaScript re-rendering.

#### D. Performance & Utility Hooks Ecosystem
ShinUI organizes headless hooks into targeted subpath packages:
1. **Performance Hooks:**
   - `useVirtualList`: List and table windowing engine.
   - `useMeasure`: Real-time dimension observer backed by a `ResizeObserver` singleton.
   - `useIntersectionObserver`: Viewport boundary detection for lazy loading and infinite scrolling.
   - `useDebounce` & `useThrottle`: Call frequency optimization for search inputs and scroll handlers.
2. **State & Interaction Hooks:**
   - `useControllableState`: Seamless dual-state management (controlled vs. uncontrolled).
   - `useRovingFocus`: Keyboard navigation for accessibility compliance.
   - `useDismiss`: Click-outside and Escape key dismissal handling.
   - `useMediaQuery`: SSR-safe responsive breakpoint synchronization.
   - `useLocalStorage`: Hydration-safe persistent browser storage.

---

## 3. Technical Risk Matrix & Mitigation Strategies

| # | Technical Risk | Severity | Mitigation Strategy in ShinUI |
| :--- | :--- | :---: | :--- |
| 1 | **Dynamic row height jitter in VirtualList** | Medium | Coordinate caching via `sizeCache` paired with `ResizeObserver` measurements to absorb scroll offsets without visual jitter. |
| 2 | **SVG performance degradation with dense datasets (> 5,000 points)** | Low | Integrated Largest Triangle Three Buckets (LTTB) downsampling algorithm (`downsampleLTTB`) to compress points while preserving visual extrema. |
| 3 | **Legacy browser support for the Popover API** | Low | Fallback lightweight listener module (`useDismiss`). Baseline 2024 covers over 90% of global browser traffic. |
| 4 | **Hydration mismatches with `useLocalStorage` & `useMediaQuery`** | Low | Implemented using React's `useSyncExternalStore` pattern to guarantee identical server and client initial states. |

---

## 4. Conclusion

Focusing core efforts on **High-Performance Data UI (List, Table, Chart) and Utility Hooks** delivers substantial, tangible advantages:
- ✅ **Addresses core SaaS requirements:** Dashboards, analytics platforms, CRMs, and consoles universally require high-throughput lists, tables, charts, and hooks.
- ✅ **Decisive bundle advantage:** Replaces disjointed multi-package dependencies (Recharts 300 KB + TanStack Table 50 KB + react-window 30 KB + Radix 80 KB) with a single, cohesive, RSC-native library under 15 KB.
- ✅ **Architectural durability:** Engineered directly on Web Standards and the pure Bun toolchain.

Detailed execution phases and sprint milestones are documented in: [Implementation Plan](./2026-10-01-implementation-plan.md).

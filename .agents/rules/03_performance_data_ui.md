# Rule 03: High-Performance Data UI (List, Table, Chart) & Hooks

This document sets the mandatory standards for building large dataset components and utility hooks across ShinUI.

---

## 1. Virtualized List (`<VirtualList />` & `useVirtualList`)

1. **Windowing Principle:**
   - Only render items within the `[startIndex, endIndex]` viewport window with a modest `overscan` buffer (default: 3–5 items).
   - Position the virtual container using `transform: translateY(...)` or absolute positioning with top/bottom padding offsets.
2. **Dynamic Item Heights:**
   - Use the `useMeasure` hook (`ResizeObserver`) to measure row heights dynamically upon render.
   - Cache measured coordinates in an array or map to prevent layout thrashing and redundant computations.
3. **Leverage Modern CSS:**
   - Apply CSS `content-visibility: auto` and `contain-intrinsic-size` to large list containers.

---

## 2. High-Performance Data Table (`<Table />`, `<DataTable />`)

1. **Semantic HTML Markup:**
   - Always render semantic table elements: `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>`.
   - Freeze headers (`<thead>`) and fixed columns using CSS `position: sticky; top: 0; z-index: ...`.
2. **Headless Sorting & Filtering:**
   - Use stable sorting algorithms that never mutate the original input array.
   - Debounce search and filter queries using `useDebounce` to keep the main thread responsive.
3. **Integrated Virtualization:**
   - Enable virtual scrolling via `useVirtualList` when rendering tables with more than 500 rows.

---

## 3. Ultra-Lightweight Micro-Charts (Pure SVG/Canvas)

1. **Zero External Chart Dependencies:**
   - Never import Recharts, Chart.js, D3 bundles, or ECharts.
   - Render chart paths using native SVG `<path d="...">` with spline curves calculated from concise coordinate interpolation algorithms.
2. **CSS Variable Theming:**
   - Bind SVG `stroke` and `fill` attributes directly to theme variables:
     `stroke="var(--shin-primary)"`, `fill="var(--shin-accent)"`.
   - Dark and light modes adapt instantly without JavaScript re-renders.

---

## 4. Hook Authoring Standards (`@punctul/primitives`)

1. **Lifecycle Cleanup:** Every `useEffect` that attaches event listeners (`resize`, `scroll`, `keydown`, `matchMedia`) must return an explicit cleanup function `return () => ...`.
2. **Judicious Memoization:** Use `useCallback` and `useMemo` only when dependencies prevent expensive recalculations (such as virtual window bounds across thousands of items).
3. **Micro-Footprint:** Keep individual hooks small and dependency-free; do not pull optional packages into a hook entrypoint.

# Detailed Technical Implementation Plan: ShinUI (Performance UI, Hooks & TypeScript 7)

> **Type:** Report · **Status:** Frozen
> **Snapshot:** v0.1.0-beta (2026-10-01) · **Commit:** 99e94df
> **Owner:** @shinui/maintainers · **Last reviewed:** 2026-10-21
> **Applies to:** v0.1.x
> **Scope:** original phased plan, monorepo baseline, delivery assumptions
> **Current plan:** [Roadmap](../roadmap.md) · **Normative rules:** [Architecture](../architecture.md)

> **Historical snapshot.** This was the implementation plan for the 2026-10-01 beta. The
> repository has since shipped those phases; package inventory, entrypoints, and roadmap
> status may differ. Use [Roadmap](../roadmap.md) for current status and
> [Architecture](../architecture.md) for current design. Paths in the historical monorepo
> tree reflect the 2026-10-01 layout, not the current documentation filenames.

This document establishes the implementation roadmap, monorepo architecture, phase-by-phase engineering tasks, and acceptance criteria for **ShinUI**, organized around our four foundational pillars: **Platform-First, Minimal Dependencies, RSC Split Architecture, and High-Performance Data UI & Utility Hooks**, running on a **Pure Bun Stack & TypeScript 7.0**.

---

## 1. Architectural Decisions Record (ADR)

| Area | Decision | Engineering Rationale |
| :--- | :--- | :--- |
| **Distribution Model** | **Dual Distribution Model** | Publishes both compiled npm packages (`@shinui/core`, `@shinui/primitives`) with subpath exports and an interactive CLI (`npx shinui add <component>`) to eject source code directly into projects like shadcn/ui. |
| **Monorepo & Build Toolchain** | **Pure Bun Stack** | Powered exclusively by Bun Workspaces, `bun build`, and `bun test`. Eliminates external bundler bloat (Turborepo, tsup) and maximizes developer velocity. |
| **Language & Compiler** | **TypeScript 7.0 (Go Native Compiler)** | Leverages the Go-native `tsc` compiler for 8x–12x faster type checking and declaration emission (< 300 ms), drastically reducing RAM usage and gracefully handling complex generic table/list types. |
| **Styling & Tokens** | **Hybrid CSS Variables + Tailwind v4** | Design tokens are written as native CSS custom properties (`tokens.css`) paired with Tailwind CSS v4 utility classes. Developers on Tailwind v3/v4 or plain CSS can use ShinUI styles immediately by importing the stylesheet. |
| **Core Value Proposition** | **High-Performance Data UI & Utility Hooks** | Prioritizes high-throughput data tools: Virtualized List, High-Performance Data Table, hardware-accelerated SVG/Canvas Micro-Charts, and a comprehensive utility hooks suite. |
| **Feature Sequencing** | **Foundation & Hooks ➔ Core UI ➔ Performance Data UI ➔ Docs & CLI** | Solidifies micro-hooks and core primitives first, follows with high-performance data UI components (VirtualList, Table, Chart), and finishes with interactive Next.js 16 documentation and CLI tooling. |
| **Documentation & Showcase** | **Next.js 16 (App Router + React 19)** | Leverages the latest Next.js release to validate React 19 RSC, Server Actions, `useActionState`, and live performance benchmarks. |

---

## 2. Monorepo Architecture (Pure Bun Stack + TypeScript 7)

```text
shinui/
├── .github/
│   └── workflows/              # CI: bun test, bun build, typecheck (TS 7), release
├── apps/
│   └── docs/                   # Next.js 16 (App Router + React 19) docs & showcase
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx
│       │   ├── docs/           # Component & Hooks API documentation
│       │   └── benchmarks/     # Live performance benchmarks (100k list, table, charts)
│       ├── components/
│       ├── content/            # MDX documentation & component playgrounds
│       └── package.json
├── packages/
│   ├── primitives/             # Headless hooks & core performance utilities (< 3 KB)
│   │   ├── src/
│   │   │   ├── state/          # use-controllable-state.ts
│   │   │   ├── a11y/           # use-roving-focus.ts, use-dismiss.ts
│   │   │   ├── performance/    # use-virtual-list.ts, use-measure.ts, use-intersection-observer.ts, use-debounce.ts, use-throttle.ts
│   │   │   └── sensors/        # use-media-query.ts, use-local-storage.ts
│   │   ├── package.json        # Subpath exports: ./state, ./a11y, ./performance, ./sensors
│   │   └── tsconfig.json
│   ├── core/                   # Styled components (Tailwind v4 + Native CSS variables)
│   │   ├── src/
│   │   │   ├── button/         # Button (RSC) & ButtonInteractive (Client)
│   │   │   ├── dialog/         # Native <dialog> wrapper with sync ref
│   │   │   ├── popover/        # Native Popover API + @floating-ui/dom
│   │   │   ├── accordion/      # Native <details name="..."> + CSS grid animation
│   │   │   ├── switch/         # Native <input type="checkbox" role="switch">
│   │   │   ├── input/          # Native text input with constraint validation
│   │   │   ├── list/           # VirtualList, InfiniteList
│   │   │   ├── table/          # Table, DataTable, VirtualTable
│   │   │   ├── chart/          # Sparkline, BarChart, LineChart, AreaChart, DonutChart
│   │   │   └── styles/         # base.css, shared.css, animations.css (keyframe library)
│   │   ├── package.json        # Subpath exports: ./button, ./dialog, ./list, ./table, ./chart, etc.
│   │   └── tsconfig.json
│   ├── cli/                    # CLI tool ('npx shinui add <component>')
│   │   ├── src/
│   │   │   ├── commands/       # init, add, diff, list
│   │   │   ├── registry/       # Component templates metadata
│   │   │   └── index.ts
│   │   └── package.json
│   └── tokens/                 # Design tokens (CSS custom properties, themes)
│       ├── src/
│       │   ├── tokens.css
│       │   └── index.ts
│       └── package.json
├── docs/                       # Technical architecture and guidelines
│   ├── 01_architecture_evaluation.md
│   └── 02_implementation_plan.md
├── package.json                # Bun workspaces configuration
├── tsconfig.base.json          # TypeScript 7.0 Base Configuration
└── bun.lock
```

---

## 3. Phased Implementation Roadmap

### Phase 1: Bun Monorepo Foundation, TypeScript 7 & Hooks Ecosystem (Sprint 1)

#### 1.1. Workspace Configuration & TypeScript 7.0 with Bun
- Root `package.json` with `"workspaces": ["packages/*", "apps/*"]`.
- **TypeScript 7.0 Base Configuration (`tsconfig.base.json`)**:
  ```json
  {
    "$schema": "https://json.schemastore.org/tsconfig",
    "compilerOptions": {
      "target": "ES2023",
      "lib": ["DOM", "DOM.Iterable", "ES2023"],
      "module": "ESNext",
      "moduleResolution": "bundler",
      "jsx": "react-jsx",
      "strict": true,
      "noImplicitAny": true,
      "strictNullChecks": true,
      "exactOptionalPropertyTypes": true,
      "noUncheckedIndexedAccess": true,
      "skipLibCheck": true,
      "declaration": true,
      "declarationMap": true,
      "isolatedModules": true,
      "types": ["bun", "react", "react-dom"]
    }
  }
  ```
- Explicit `"types": ["bun", "react", "react-dom"]` avoids unneeded node_modules resolution scans in TS 7.
- Build scripts run via `bun build` (dual ESM/CJS) paired with `bun x tsc -p ./tsconfig.json --emitDeclarationOnly`.
- Automated test runs powered by `bun test`.

#### 1.2. Headless Primitives (`@shinui/primitives`)
- **State & A11y Suite:**
  - `useControllableState<T>`: Dual controlled/uncontrolled state handler.
  - `useRovingFocus`: WAI-ARIA roving tabindex keyboard navigation (`Arrow keys`, `Home`, `End`).
  - `useDismiss`: Fallback click-outside and Escape key dismissal handling.
- **Performance Suite:**
  - `useVirtualList`: Core virtualization hook with high-speed range slicing and dynamic height support.
  - `useMeasure`: Real-time dimension observer backed by a shared `ResizeObserver` singleton.
  - `useIntersectionObserver`: Viewport entry/exit detection for infinite scroll and lazy rendering.
  - `useDebounce` & `useThrottle`: Event rate-limiting for search inputs and scroll handlers.
- **Sensors Suite:**
  - `useMediaQuery`: SSR-safe responsive breakpoint synchronization via `useSyncExternalStore`.
  - `useLocalStorage`: Hydration-safe persistent browser storage.
- 100% test coverage using `bun test`.

#### 1.3. Design Tokens (`@shinui/tokens`) & CSS Engine
- Central stylesheet `tokens.css`:
  - Modern HSL/OKLCH color palettes: `--shin-bg`, `--shin-fg`, `--shin-primary`, `--shin-fg-muted`, `--shin-border`, `--shin-accent`.
  - Spacing, radii, typography, and elevation scales.
  - Native dark and light mode support via CSS variables.

---

### Phase 2: Core Platform-First Components (Sprint 2)

#### 2.1. `Button` (RSC First + Interactive Variant)
- **`Button` (Server Component)**: Renders native HTML `<button>` or `<a>` supporting React 19 `formAction` and pending states with zero client bundle overhead.
- **`ButtonInteractive` (Client Component)**: Adds click ripple effects, audio feedback, and micro-animations.

#### 2.2. `Dialog` (Native `<dialog>` Wrapper)
- Native HTML `<dialog>` promoted to the browser's Top Layer.
- Synchronizes declarative React state (`open`) with imperative `.showModal()` and `.close()` methods.
- Listens to native `cancel` events to update state when the user presses `Escape`.
- Backdrop blur styling (`::backdrop` with `backdrop-filter: blur(8px)`).
- Native browser scroll locking.

#### 2.3. `Popover` & `DropdownMenu` (Native Popover API + `@floating-ui/dom`)
- Popover API (`popover="auto"`):
  - Automatic promotion to the Top Layer above existing stacking contexts.
  - Automatic light-dismiss on outside clicks.
- Coordinate calculation via `@floating-ui/dom` (~2.5 KB):
  - Updates CSS variables `--popover-x` and `--popover-y`.
  - Automatic flipping and shifting to prevent viewport clipping.
- `DropdownMenu`: Integrates Popover positioning with `useRovingFocus`.

#### 2.4. `Accordion` (Native `<details name="...">` + CSS Grid Animation)
- Uses standard `<details name="...">` groups for mutually exclusive accordions with 0 KB JavaScript.
- Smooth expansion and collapse via CSS Grid `grid-template-rows: 0fr -> 1fr`.
- Native keyboard accessibility (`Space`, `Enter`).

#### 2.5. `Switch` & `Input`
- `Switch`: Built on `<input type="checkbox" role="switch">`.
- `Input`: Extends native text inputs with HTML5 constraint validation (`checkValidity()`).

---

### Phase 3: High-Performance Data UI (List, Table, Chart) (Sprint 3)

#### 3.1. High-Performance Virtualized List (`packages/core/src/list`)
- **`<VirtualList />`**:
  - Powered by `useVirtualList`.
  - Smooth scrolling across 1,000 to 100,000+ items at 60/120 FPS.
  - Dynamic item height caching backed by `useMeasure`.
  - Supports horizontal and vertical scrolling axes.
  - Employs CSS `content-visibility: auto` and `contain-intrinsic-size` for layout skipping.
- **`<InfiniteList />`**:
  - Integrates `useIntersectionObserver` at the list footer to trigger `onLoadMore` seamlessly.

#### 3.2. High-Performance Data Table (`packages/core/src/table`)
- **`<Table />`**:
  - Native semantic structure: `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`.
  - Sticky headers and pinned columns via CSS `position: sticky`.
- **`<DataTable />` & `<VirtualTable />`**:
  - **Headless Sorting**: Multi-column sorting powered by immutable algorithms.
  - **Filtering**: Real-time filtering with debounced search queries via `useDebounce`.
  - **Column Resizing**: Pointer-capture width adjustments.
  - **Virtual Scrolling**: Integrated row virtualization rendering 50,000+ rows smoothly with ~30 active DOM nodes.

#### 3.3. Hardware-Accelerated Micro-Chart Primitives Suite (`packages/core/src/chart`)

- **Architectural Philosophy:**
  - **Zero Bloatware:** Under 4 KB total gzip budget for all charting primitives combined. No D3 monolith, no Recharts, no Chart.js, no Zag.js.
  - **Platform-First Rendering:** Pure vector SVG elements (`<svg>`, `<path>`, `<rect>`, `<circle>`, `<polygon>`) with optional hardware-accelerated Canvas fallback for high-throughput scatters (50,000+ points).
  - **Instant OKLCH Theming:** Fully styled using CSS custom properties (`--shin-chart-1` through `--shin-chart-8`, `--shin-primary`, `--shin-border`). Switching between Light and Dark mode requires zero JavaScript recalculation or canvas redraws.
  - **Server-by-Default (RSC Split):** Static chart visualizations render 100% on the server as pure SVG markup (**0 KB client JS**). Interactive behaviors (dynamic crosshairs, hover tracking, floating tooltips) are encapsulated in opt-in client wrappers via `useChartInteraction`.

##### 3.3.1. Core Foundation Chart Primitives
1. **`<Sparkline />` (Server Component - 0 KB Client):**
   - High-density trendlines designed for embedding in Table cells, Stat cards, and inline metrics.
   - Smooth Fritsch-Carlson monotone cubic spline interpolation (`getMonotoneSplinePath`) or linear fallback.
   - Optional shaded gradient fill area and min/max/endpoint indicator dots.
2. **`<BarChart />` (Hybrid RSC / Client Interactive):**
   - Vertical column and horizontal bar visualizations.
   - Rounded bar caps (`rx={barRadius}`), customizable grid ticks, and categorical axis labels.
   - Hover tracking with localized highlight state and high-precision tooltip.
3. **`<LineChart />` & `<AreaChart />` (Hybrid RSC / Client Interactive):
   - Single and multi-series continuous curves with Fritsch-Carlson monotone cubic spline math.
   - Largest Triangle Three Buckets (LTTB) downsampling (`downsampleLTTB`) to cap SVG DOM nodes at 500 points without visual degradation.
   - Shaded area with SVG linear gradients, synchronized crosshair indicator, and binary-searched hover tracking.
4. **`<DonutChart />` (Server Component - 0 KB Client):**
   - Pure SVG `stroke-dasharray` and `stroke-dashoffset` ring calculations.
   - Single progress circle or multi-segment breakdown with automated color rotation (`DEFAULT_DONUT_COLORS`).
   - Supports custom `centerContent` (e.g. large percentage text, KPI value).

##### 3.3.2. Standout Specialized Chart Suite (Roadmap & Specifications)
1. **`<RadarChart />` (Spider / Kiviat Diagram):**
   - **Use Case:** Multi-dimensional evaluations (AI model benchmark scores, developer skill matrices, Web Vitals metrics, multi-attribute comparisons).
   - **Math:** Polar projection: for $n$ axes, angle $\theta_i = \frac{2\pi i}{n} - \frac{\pi}{2}$; coordinates $(x, y) = (cx + r \cdot \frac{v_i}{v_{\max}} \cdot \cos\theta_i, cy + r \cdot \frac{v_i}{v_{\max}} \cdot \sin\theta_i)$.
   - **Markup:** Concentric polygon grid tracks, radial axis spokes, semi-transparent filled polygon areas (`fill-opacity="0.25"`), and vertex hover markers.
   - **Server Boundary:** Pure Server Component by default; opt-in vertex tooltip.
2. **`<RadialBarChart />` & `<GaugeChart />` (Circular KPI Meters):**
   - **Use Case:** Apple Watch-style concentric activity rings, system resource meters (CPU/Memory/Disk), SLA uptime dials, speedometer gauges.
   - **Math:** Concentric circular arcs with varying radii and rounded caps (`stroke-linecap="round"`). For `<GaugeChart />`, semi-circle (180°) or open-arc (240°) radial projection with customizable threshold zones (safe, warning, critical).
   - **Server Boundary:** Pure Server Component (0 KB Client).
3. **`<HeatmapChart />` (Activity Grid & Density Matrix):**
   - **Use Case:** GitHub contribution activity matrix, 24x7 hourly server load, API response time distribution, correlation matrices.
   - **Math:** 2D grid matrix mapping coordinates $(row, col)$ to SVG `<rect>` cells. Quantized color bucketing using CSS variables (`--shin-chart-1` through `--shin-chart-8`) or OKLCH opacity scale.
   - **Performance:** Instantaneous rendering of 365+ daily cells or 168 weekly hour slots with 60 FPS CSS hover transitions.
4. **`<FunnelChart />` (Conversion Pipeline):**
   - **Use Case:** SaaS user acquisition pipelines, e-commerce checkout step drop-off, onboarding funnel analytics.
   - **Math:** Proportional trapezoidal SVG paths connecting stage widths: `M x1,y1 L x2,y2 L x3,y3 L x4,y4 Z`.
   - **Features:** Drop-off rate percentages between adjacent steps, stage value indicators, and customizable orientation (vertical or horizontal).
5. **`<ScatterChart />` / `<BubbleChart />` (Correlation & Outlier Explorer):**
   - **Use Case:** Latency vs. Throughput, price vs. quality distribution, memory vs. execution time, cluster analysis.
   - **Math:** 2D Cartesian mapping $(x, y)$ with optional 3rd dimension $z$ controlling bubble radius ($r = \text{scaleZ}(z)$).
   - **Performance:** SVG `<circle>` nodes with quadtree/Voronoi or binary search hover proximity. Optional Canvas 2D fallback for 50,000+ points.
6. **`<CandlestickChart />` (OHLC Financial & Percentile Distribution):**
   - **Use Case:** Stock/Crypto trading, financial markets, API latency percentiles (Min, p50, p90, Max).
   - **Math:** For each period: vertical line for High-Low range (wick), centered rectangle for Open-Close range (body). Bullish (`close >= open`) uses `--shin-success`, Bearish uses `--shin-danger`.
7. **`<TreemapChart />` (Hierarchical Weight Partitioning):**
   - **Use Case:** Disk storage breakdown, asset allocation, category market capitalization.
   - **Math:** Pure TypeScript squarified treemap layout algorithm producing non-overlapping rectangular coordinates with optimal aspect ratios close to 1:1.

##### 3.3.3. Multi-Series & Stacked Layout Extensions
- **Stacked & Grouped `<BarChart />`:**
  - Grouped: Side-by-side sub-bars per category for direct comparison across multiple series.
  - Stacked: Cumulative vertical/horizontal bars showing both part-to-whole breakdown and aggregate total.
  - 100% Normalized Stacked: Proportional distribution across categories.
- **Stacked `<AreaChart />`:**
  - Layered spline fills computing cumulative Y baselines, preserving area continuity with zero line crossings.

##### 3.3.4. Server vs. Client Boundary Matrix

| Component | Default Mode | Client Bundle | Interactive Features (Opt-in) |
| :--- | :--- | :--- | :--- |
| `<Sparkline />` | Server Component | 0 KB | Point tooltips (optional) |
| `<DonutChart />` | Server Component | 0 KB | Segment hover highlights |
| `<RadialBarChart />` / `<GaugeChart />` | Server Component | 0 KB | Value animations |
| `<HeatmapChart />` | Server Component | 0 KB | Cell hover popovers |
| `<FunnelChart />` | Server Component | 0 KB | Stage breakdown tooltips |
| `<RadarChart />` | Server Component | 0 KB | Vertex hover inspect |
| `<BarChart />` | Client Component | < 1.2 KB | Hover bars, crosshair, dynamic tooltip |
| `<LineChart />` & `<AreaChart />` | Client Component | < 1.4 KB | Monotone crosshair, LTTB tracking, tooltip |
| `<ScatterChart />` | Client Component | < 1.3 KB | Nearest point collision, bubble inspection |
| `<CandlestickChart />` | Client Component | < 1.4 KB | Period OHLC hover crosshair & info box |
| `<TreemapChart />` | Server Component | 0 KB | Subtree zoom & tooltip inspection |

##### 3.3.5. Mathematical Engine in `@shinui/shared/math`
- `getLinearScale([min, max], [rangeMin, rangeMax])`: Maps numerical domains to screen coordinates.
- `downsampleLTTB(points, threshold)`: Largest Triangle Three Buckets algorithm preserving visual peaks while capping SVG nodes.
- `getMonotoneSplinePath(points)`: Fritsch-Carlson cubic spline generating smooth curves without overshoot.
- `findClosestIndexBinary(mouseX, scaleX, length)`: O(log n) proximity search for hover tracking.
- `getPolarCoordinates(cx, cy, radius, angle)`: Trigonometric mapping for Radar, Gauge, and RadialBar charts.
- `getSquarifiedTreemap(nodes, bounds)`: Bruls-Huizing-van Wijk squarified layout algorithm for treemaps.

---

### Phase 4: CLI Ejection Tool & Next.js 16 Documentation (Sprint 4)

#### 4.1. CLI Tool (`packages/cli`)
- Command name: `shinui` (invoked via `bunx shinui` or `npx shinui`).
- Core commands:
  - `init`: Generates `shinui.json` and imports token stylesheets.
  - `add <component>`: Ejects component or hook source code directly into user projects (shadcn model).
  - `diff`: Compares local ejected code against upstream ShinUI definitions.
  - `list`: Lists available components and hooks.

#### 4.2. Documentation & Showcase (`apps/docs`)
- Built with **Next.js 16 (App Router + React 19)**:
  - Interactive playgrounds for all components and utility hooks.
  - **Live Performance & Bundle Benchmark Tracker**:
    - Real-world 100,000-item render comparisons: **ShinUI VirtualList** vs. `react-window` vs. unvirtualized DOM.
    - Bundle size benchmarks: **ShinUI Charts** (~4 KB) vs. **Recharts** (~300 KB) vs. **Chart.js** (~150 KB).
    - Table benchmarks: **ShinUI DataTable** vs. **TanStack Table**.

---

## 4. Testing Plan & Acceptance Criteria (Definition of Done)

1. **Performance & Bundle Budgets**:
   - `@shinui/primitives`: All hooks combined under 3 KB gzip.
   - Micro-Charts: Complete chart engine under 4 KB gzip.
   - VirtualList: Sustained 60/120 FPS when scrolling 100,000 items; RAM footprint under 50 MB.
   - Static RSC: 0 KB client JavaScript payload.
   - **TypeScript 7 Compilation**: Type check and `.d.ts` emission across monorepo under 500 ms.
2. **Accessibility (A11y)**:
   - 100% WCAG 2.1 Level AA compliance validated by automated accessibility scans.
   - Table supports `aria-sort`, `role="table"`, and keyboard navigation via `useRovingFocus`.
3. **Cross-Browser & Hydration Consistency**:
   - Verified across Chrome, Edge, Safari, and Firefox.
   - Zero hydration mismatch warnings in React 19 / Next.js 16 (specifically with `useLocalStorage` and `useMediaQuery`).
4. **Code Quality**:
   - 100% strict TypeScript 7.0 with zero `any` types.
   - Interactive demos and documentation available for every component and hook in `apps/docs`.

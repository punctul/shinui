# ShinUI Architecture

> **Type:** Architecture · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-27
> **Applies to:** v0.3.x
> **Canonical for:** system architecture, package boundaries, RSC policy, platform strategy
> **Related:** [Roadmap](./roadmap.md) · [Review gates](./review-gates.md) · [Component & Hook Guidelines](./component-hooks.md) · [Composition](./composition.md)

This is the normative architecture reference for ShinUI. It describes the system as it is
designed today, not the history of how it got here. Release history lives in
[reports](./reports/), delivery status lives in the [roadmap](./roadmap.md), and public
component APIs live in the docs app (`apps/docs`).

---

## 1. Vision & Core Principles

ShinUI is an ultra-lightweight React 19 UI library for data-dense applications. It is built on
four non-negotiable principles:

1. **Platform-first over JavaScript polyfills.** Prefer native `<dialog>`, the Popover API,
   `<details name="...">`, and HTML5 constraint validation before writing runtime code.
2. **Minimal external dependencies.** No Radix, React Aria, Zag.js, Recharts, Chart.js, or
   TanStack Table. `@floating-ui/dom` is the only external positioning/math dependency.
3. **Server by default (RSC split).** Static presentation renders as React Server Components;
   interactivity lives in explicit client islands.
4. **Performance data UI and headless hooks.** Virtualized lists, a semantic data table,
   zero-dependency SVG/Canvas charts, and reusable state/a11y/performance primitives.

The library targets React 19+, modern evergreen browsers (Popover API baseline 2024), and a
pure Bun toolchain with TypeScript 7.

---

## 2. Technology Stack

| Layer | Selection | Rationale |
| :--- | :--- | :--- |
| Framework | React 19+ (RSC, Actions, `useActionState`) | Server rendering with zero client JS for static parts. |
| Language | TypeScript 7.0 (Go-native compiler), strict mode, zero `any` | Fast project-wide checking and declaration emission. |
| Monorepo / build | Bun workspaces, `bun build`, `bun test` | One toolchain for install, build, test, and scripts. |
| Styling | Native CSS custom properties + Tailwind CSS v4 bridge | No runtime CSS-in-JS; tokens are the source of truth. |
| Positioning | `@floating-ui/dom` | Collision-aware coordinates for anchored overlays only. |
| Class merging | `clsx` (via `@punctul/shared/style`) | Conditional class composition without runtime CSS or Tailwind conflict resolution. |
| Animation | CSS transitions/keyframes + Web Animations API | Composited motion; no animation runtime dependency. |
| Docs / benchmarks | Next.js 16 App Router (`apps/docs`) | Validates RSC, Server Actions, and live performance benchmarks. |

### Dependency Policy

- Runtime dependencies are limited to the packages listed above. Adding a new runtime
  dependency requires an architecture decision and a review-gate exception.
- Internal packages always import through their primary subpath (for example
  `@punctul/shared/style`, `@punctul/primitives/a11y`), never through a proxy barrel.
- Packages with CSS declare `"sideEffects"` for their stylesheets; pure packages declare
  `"sideEffects": false`.
- Every subpath export provides `types`, `import`, and `require` entries.

---

## 3. Package Architecture

| Package | Responsibility | Runtime dependencies |
| :--- | :--- | :--- |
| `@punctul/core` | Styled components, chart engines, data UI, co-located component hooks | `@floating-ui/dom`, internal packages |
| `@punctul/primitives` | Headless hooks: state, a11y, performance, sensors, form, overlay, motion | `@floating-ui/dom` (overlay), `@punctul/shared` |
| `@punctul/shared` | Pure stateless utilities: class joining, constants, math, date, DOM | `clsx` |
| `@punctul/tokens` | OKLCH design tokens, density scales, dark mode, Tailwind v4 bridge | None |
| `shinui` | CLI for source ejection (`shinui init`, `add`, `diff`, `list`) | None |
| `apps/docs` | Public documentation, playgrounds, and benchmarks | Workspace packages |

The generated component/hook inventory lives in `apps/docs/content/registry.ts` and
`packages/cli/src/registry/components.json`. Do not hand-maintain counts in prose.

### Entrypoint Split

Static and interactive code are separate entrypoints so a server component never pulls a
client bundle:

| Entrypoint | Boundary | Purpose |
| :--- | :--- | :--- |
| `@punctul/core/button` | Server-safe | Native `<button>` / `<a>` with `formAction`. |
| `@punctul/core/button/interactive` | Client | Ripple, pending, and loading behavior. |
| `@punctul/core/table` | Server-safe | Semantic table primitives. |
| `@punctul/core/list` | Server-safe | Semantic content lists (`List` / `ListItem`). |
| `@punctul/core/modal` | Client | Native `<dialog>` shell with centered dialog and edge drawer skins. |
| `@punctul/core/virtual-list` | Client | `VirtualList`, `InfiniteList`, `VirtualGrid`, and `VirtualListItem` row chrome. |
| `@punctul/core/table/data` | Client | Sorting, filtering, selection, pagination, virtualization. |
| `@punctul/core/chart` | Server-safe | Chart primitives and layout engine. |
| `@punctul/core/chart/interactive` | Client | Hover, crosshair, tooltip, brush, and legend interaction. |
| `@punctul/core/select/native` | Server-safe | Native `<select>` wrapper. |
| `@punctul/core/nav` | Server-safe | Navigation landmark, sections, labels, and anchors with explicit active state. |
| `@punctul/core/nav/interactive` | Client | Router-driven active links (`NavPathProvider` + `NavLinkActive`). |
| `@punctul/core/codeblock/copy` | Client | Clipboard island. |
| `@punctul/core/avatar/media` | Client | Image loading/fallback island. |

Individual chart components (`line-chart`, `bar-chart`, `area-chart`, `sparkline`, and the
specialized families) are also exported as their own subpaths, as are the docs-shell
components (`nav`, `navbar`, `steps`, `scroll-progress`, `hover-card`, `toggle-group`,
`resizable`) and the `useScrollSpy`/`useColorMode` sensors in `@punctul/primitives/sensors`.

CSS follows the same split: `@punctul/core/styles.css` is the all-in-one stylesheet, while
`@punctul/core/base.css` (tokens layer anchor, shared utilities and keyframes) plus
`@punctul/core/<component>/style.css` let a consumer load only the component CSS it uses.
Component stylesheets already include the CSS of the components they compose (chart engine,
menu core, modal shell), so import order is always `tokens → base → component`. Because that
composition is transitive, loading several per-component stylesheets duplicates shared rules;
prefer `@punctul/core/styles.css` unless you are deliberately trimming the CSS payload.

### Published Artifacts

- Packages ship ESM and CJS JS plus type declarations. Emitted declarations are post-processed
  to add `.js` (or `/index.js`) to relative import/export specifiers so consumers using
  TypeScript `moduleResolution: "NodeNext"` can resolve them; source imports stay
  extensionless for the bundler-resolution workspace.
- Published `dist` output contains no source maps or declaration maps. Local type checking emits
  declarations to an ignored `.typecheck/` directory instead of `dist/`.
- Bun cannot split CJS output, so shared modules are duplicated across CJS subpath bundles.
  Prefer ESM imports in modern consumers.
- The `shinui` CLI package's `main`/`types` fields point at its executable entrypoint; it is
  meant to be used through its `bin` (`shinui`), not imported as a library.

---

## 4. Server / Client Boundaries

ShinUI follows a **server-by-default** model:

- Static components (`Button`, `Card`, `Badge`, `Accordion`, table primitives, static charts)
  must not contain `'use client'`.
- A component that needs state, effects, refs to DOM APIs, or browser-only sensors must be
  isolated in a dedicated client entrypoint or client sub-component. Do not make the parent
  client-only just to host one interaction. Examples of nested client islands:
  `button/interactive`, `codeblock/copy`, `nav/interactive`, and `chart/interactive`.
- Client islands accept `ref` as a normal prop (React 19); `forwardRef`, `MutableRefObject`,
  `useContext`, `useFormState`, `defaultProps`, and `propTypes` are banned.
- Never read `window`, `document`, or `localStorage` during initial render. Use
  `useSyncExternalStore`-based sensors for client-only state.

Detailed React 19 rules live in [`AGENTS.md`](../AGENTS.md) and
[`.agents/rules/01_rsc_and_react19.md`](../.agents/rules/01_rsc_and_react19.md).

---

## 5. Web Platform Strategy

| Component | Common industry approach | ShinUI approach |
| :--- | :--- | :--- |
| Modal (dialog / drawer skins) | Focus-trap JavaScript + portals | Native `<dialog>` + `showModal()` / `close()` synchronization, with dialog and drawer variants |
| Popover / Dropdown | React Aria overlays + portals | Anchored floating surface with `useDismiss` + `@floating-ui/dom` |
| Accordion / Collapsible | JS state + measured height | Native `<details name="...">` + CSS Grid `0fr → 1fr` |
| Switch / Toggle | `<div role="switch">` | Native `<input type="checkbox" role="switch">` |
| Form validation | Custom validation state | HTML5 constraint validation + `useForm` |
| Large list | `react-window` / `tanstack-virtual` | `useVirtualList` + DOM recycling + `content-visibility` |
| Data table | TanStack Table | Semantic `<table>` + co-located `useDataTable` |
| Charts | Recharts / Chart.js | Pure SVG/Canvas chart primitives (zero-dependency engine) |

Native `<dialog>` still requires imperative `showModal()` to enter the Top Layer; the
`Modal` component synchronizes declarative `open` state with the native element and listens
to `cancel`/`close` events so React state cannot drift.

---

## 6. Performance Data UI

### Virtualized List

`useVirtualList` (`@punctul/primitives/performance`) computes the visible range from
`scrollTop`, row sizes, and an overscan buffer. It uses one shared `ResizeObserver`, caches
dynamic measurements, and coalesces measurement commits per animation frame. `VirtualList`,
`InfiniteList`, `VirtualGrid`, and `TreeView` build on the same engine. `VirtualListItem`
supplies optional token-driven row chrome (padding, separators, density, slots, and visual
states) while the `children` render prop remains fully custom.

### Data Table

`@punctul/core/table` keeps semantic `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, and
`<td>` markup. `@punctul/core/table/data` adds the client layer: stable multi-column sorting,
filtering, pagination, selection, column resizing/visibility, expandable rows, CSV export,
and optional row virtualization. Sorting and filtering never mutate the source array.

### Charts

The chart family is zero-dependency SVG/Canvas. Static charts render on the server; hover,
crosshair, tooltip, brush, and legend interactions live in `chart/interactive` or individual
chart entrypoints. All charts are themed through `--shin-chart-*` and `--shin-*` CSS
variables, so light/dark switching requires no JavaScript redraw.

The suite covers Sparkline, Bar, Line, Area, Donut, Radar, RadialBar, Gauge, Heatmap,
Funnel, Scatter, Candlestick, and Treemap. Shared math (linear scales, LTTB downsampling,
monotone splines, polar coordinates, squarified treemap) lives in `@punctul/shared/math`.
Charts that convey values by geometry render a visually hidden semantic data table unless
explicitly opted out.

### Headless Hooks

The primitives package is organized by domain:

- `state`: `useControllableState`, `useToggle`, `useItemCollection`.
- `a11y`: `useRovingFocus`, `useRovingRegistry`, `useDismiss`, `useHotkey`, `useClipboard`.
- `performance`: `useVirtualList`, `useMeasure`, `useSlidingIndicator`, `useIntersectionObserver`,
  `useDebounce`, `useHover`, `useMergedRefs`, `useIsomorphicLayoutEffect`.
- `sensors`: `useMediaQuery`, `useLocalStorage`, `useColorMode`, `useScroll`, `useScrollSpy`, `useMounted`, `useReducedMotion`.
- `overlay`: `useFloatingOverlay`, `useFloating`, `useModalMeta`, `useNativeDialog`.
- `form`: `useForm`.
  The form error subscription hook `useFormErrors` is a core-domain hook exported from
  `@punctul/core/form`, not from `@punctul/primitives/form`.
- `motion`: `usePresence`, `useAnimatedList`, `useAnimatedNumber`, `useFlipTransition`.

See [Component & Hook Guidelines](./component-hooks.md) for extraction rules and the
structured-slice API pattern.

---

## 7. Styling & Accessibility

- **Tokens first:** every color, spacing, radius, and motion value references a
  `--shin-*` custom property from `@punctul/tokens`. See [Theme Tokens](./tokens.md).
- **Class naming:** `.shin-[component]` for structure, `[data-*]` and WAI-ARIA for variants
  and states. See [CSS Naming](./css-naming.md).
- **A11y baseline:** WCAG 2.1 AA, complete keyboard paths, visible focus, semantic HTML,
  and accessible names. Charts expose hidden data tables; overlays use the overlay stack so
  Escape dismisses only the topmost surface.
- **Density:** exactly three scales — `compact`, `default`, `ultra`.

---

## 8. Quality Gates & Budgets

The canonical gate list and commands live in [Review Gates](./review-gates.md). At a high
level, every change must pass:

```bash
bun run lint
bun run typecheck
bun test
bun run build
bun run check:exports
bun run check:deps
bun run check:packages
bun run check:spacing
bun run check:motion
bun run check:color
bun run check:contrast
bun run check:tokens
bun run check:widths
bun run check:docs
```

Static server components are expected to add **0 KB client JavaScript**. This is verified by
RSC boundary tests and actual build output.

---

## 9. Risks & Non-Goals

| Risk | Severity | Mitigation |
| :--- | :---: | :--- |
| Dynamic row-height jitter in virtualized lists | Medium | Shared `ResizeObserver`, cached measurements, rAF-coalesced commits. |
| SVG node growth with dense chart data | Low | LTTB downsampling and point caps in the chart engine. |
| Popover API coverage on older browsers | Low | `useDismiss` fallback; Baseline 2024 covers modern traffic. |
| Hydration mismatch in client sensors | Low | `useSyncExternalStore` + SSR-safe initial snapshots. |
| Client bundle creep from convenience wrappers | Medium | Entrypoint split, direct subpath imports, review gates. |
| Third-party API churn | Low | In-house primitives; only `@floating-ui/dom` is external. |

**Non-goals:** no Radix/React Aria/Zag.js runtime, no CSS-in-JS runtime, no monolithic chart
or table dependency, and no automatic commit/push from agents.

---

## 10. Related Documentation

- [Documentation Index](./README.md)
- [Roadmap](./roadmap.md)
- [Review Gates](./review-gates.md)
- [Composition Conventions](./composition.md)
- [Component & Hook Guidelines](./component-hooks.md)
- [CSS Naming](./css-naming.md)
- [Theme Tokens](./tokens.md)
- [Agent Rules](./agent-rules.md)

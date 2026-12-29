# ShinUI Roadmap

> **Type:** Plan · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-29
> **Applies to:** v0.4.x
> **Canonical for:** delivery status, current priorities, candidate next work
> **Related:** [Architecture](./architecture.md) · [Expansion Plan](./expansion-plan.md) · [Review gates](./review-gates.md) · [Reports](./reports/)

This is a living document. It records what has shipped, what is being worked on now, and
candidate next steps. Items under **Next** and **Later** are candidates, not commitments.
Release notes and the authoritative change history live in each package's `CHANGELOG.md`.

---

## 1. Current Snapshot

| Item | Status |
| :--- | :--- |
| Latest release | `v0.4.0` (pre-1.0 release line across `@punctul/core`, `@punctul/primitives`, `@punctul/shared`, `@punctul/tokens`, and `shinui`; see package changelogs) |
| Packages | `@punctul/core`, `@punctul/primitives`, `@punctul/shared`, `@punctul/tokens`, `shinui` CLI |
| Documentation app | Next.js 16 App Router (`apps/docs`) with guides, catalogs, playgrounds, benchmarks, and e2e/a11y/perf tests |
| Component inventory | Generated in `apps/docs/content/registry.ts` and `packages/cli/src/registry/components.json` |
| Chart suite | Zero-dependency SVG/Canvas chart families: Sparkline, Bar, Line, Area, Donut, Radar, RadialBar, Gauge, Heatmap, Funnel, Scatter, Candlestick, Treemap, Sankey, Waterfall, BoxPlot (counts derived in `apps/docs/content/site-stats.ts`) |
| Hooks | State, a11y, performance, sensors, overlay, form, and motion primitives under `@punctul/primitives/*` |

---

## 2. Shipped

| Milestone | Outcome | Evidence |
| :--- | :--- | :--- |
| Foundation | Bun workspace, TypeScript 7, headless primitives, OKLCH tokens | [`packages/primitives/CHANGELOG.md`](../packages/primitives/CHANGELOG.md), [`packages/tokens/CHANGELOG.md`](../packages/tokens/CHANGELOG.md) |
| Core platform components | Modal, Popover, DropdownMenu, Accordion, form controls, overlays | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) |
| Performance data UI | VirtualList, InfiniteList, VirtualGrid, DataTable, TreeView | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) |
| Chart suite | Static + interactive chart families, shared math, accessible data tables | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) |
| CLI | `init`, `add`, `diff`, `list`; registry-driven source ejection | [`packages/cli/CHANGELOG.md`](../packages/cli/CHANGELOG.md) |
| Docs app | Component/hook pages, playgrounds, benchmarks, Playwright e2e | `apps/docs` |
| Hardening | Correctness, a11y, performance, bundle, and edge-case fixes | [Optimization & Hardening report](./reports/2026-10-01-optimization-hardening.md) |
| Component polish | `DescriptionList`, grouped `Combobox` options, DataTable column toolbar, `RangeDatePicker`, `VirtualListHandle.getRenderedCount()` | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) |
| Upstream primitives | `ColorPicker`, `VisuallyHidden`, `useFilePicker`, `Dropzone` click-to-browse/labels, `Toaster.closeLabel` | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md), [`packages/primitives/CHANGELOG.md`](../packages/primitives/CHANGELOG.md) |
| `v0.2.0` Data UI expansion | Timeline, NumberField, OtpInput, Transfer, TreeSelect, Sankey, Waterfall and Box Plot charts, Card slots, CLI registry, docs pages, and consumer Agent Skill | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) · [`skills/shinui`](../skills/shinui/SKILL.md) |
| `v0.3.0` Variant & contract harmonization | Unified `soft`/`outline`/`ghost` variants, `ShinFieldVariant` (`default`/`filled`/`flush`), `Menubar` surface variants, orthogonal `Text` props, nested `[data-theme="light"]`/`[data-theme="dark"]` subtrees, Calendar RTL/i18n labels, static `@punctul/core/modal/slots`, `check:contrast` and `check:motion` gates | [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) · [`packages/primitives/CHANGELOG.md`](../packages/primitives/CHANGELOG.md) |
| SaaS, DevTools & ecosystem additions | `RangeSlider`, `useStickToBottom`/`useSelection`, ANSI/diff helpers, `AlertDialog` static slots, `SegmentedControl`/`TimePicker`/`TreeSelect` removal, OKLCH Theme Studio, DTCG export, Agent Skill eval suite | [Expansion Plan](./expansion-plan.md) |

---

## 3. Now

**Server-first data grid** — a grid for React Server Components where the URL holds the state,
the server does the heavy work, and the client handles interaction only. Implemented, unreleased:

- Server mode for `DataTable` (`rowCount`).
- URL state: `@punctul/core/table/query`, `useTableQuery`,
  [ADR 0002](./adr/0002-server-grid-boundary.md), and a server-grid recipe.
- Range loading while scrolling (`dataOffset`, `onVisibleRangeChange`).
- Client-side grouping and aggregation (`groupBy`, `ColumnDef.aggregate`).
- Evidence: the `check:size` gate, `apps/docs/scripts/measure-grid.ts`, and three engineering notes.

Also implemented: an error state with retry, controllable groups, and the `LogViewer` and
`DiffViewer` components with a deployments recipe.

Next: release it, then measure it in Firefox and Safari.

Alongside it: keep the e2e/a11y/performance suites green and docs, registries, and the Agent Skill
in sync (`check:docs`, `check:skill`); see [Agent Skill](./agent-skill.md).

---

## 4. Next (candidates)

After the data grid release, in this order:

- A json-render catalog for tables and charts, once the generative UI formats settle.
- A CSS Anchor Positioning spike; supersede [ADR 0001](./adr/0001-floating-positioning.md) with a
  new ADR if it holds up.

Smaller follow-ups from the hardening effort:

1. **Chart interaction reuse.** Scatter and Candlestick only need `ChartGrid`/`useChartInteraction`
   reuse once a 2D closest-point strategy is required; Bar already shares both. Deferred until a
   concrete interaction need appears.
2. **Listbox consolidation.** Deferred listbox internal consolidation from the
   [Codebase Audit](./reports/2026-11-29-codebase-audit.md); timebox as a follow-up now that the
   Track A P0 components have landed.
3. **Scroll-Driven Animation polish.** Apply the `ScrollProgress` `animation-timeline: scroll()`
   pattern to `ScrollArea` edge shadows and `DataTable` sticky-header elevation.
4. **Post-expansion hardening.** Add targeted Playwright a11y/interaction coverage for
   `RangeSlider`, Theme Studio, and the new hooks.

**Evaluated and closed:**

- **AI chat components** (`PromptComposer`, `Conversation`/`Message`, `ToolCall`/`ApprovalCard`,
  `Citation`/`SourceList`). Closed: widely available in the shadcn ecosystem, so they would not set
  ShinUI apart.

- **Shared cartesian chart shell for Bar/Scatter/Candlestick.** Shared chrome already lives in
  `ChartSurface`, `useCartesianChrome`, `ChartGrid`, `CartesianAxes`, and `useChartLayout`; Bar
  and Scatter reuse it, and Candlestick's OHLC geometry is too different to force through
  `LineChartBase`. No further unification planned.
- **`AlertDialog` static slots.** `@punctul/core/alert-dialog/slots` now exports server-safe
  `AlertDialogHeader` and `AlertDialogFooter`, mirroring `@punctul/core/modal/slots`.
- **`Collapsible`.** Closed — `Accordion type="single"` covers single-panel disclosure natively.
- **`Banner`, `SplitButton`, `TimePicker`, `TreeSelect`, `ReasoningPanel`.** Removed as thin
  presets — compose `Alert`, `Button` + `DropdownMenu`, `Input type="time"`,
  `NativeSelect`/`TreeView`, and native `<details>`/`Accordion` instead.
- **Track D ecosystem items.** OKLCH Theme Studio, W3C DTCG export, and Agent Skill evaluation
  suite are delivered; Track A–C component work remains tracked in the
  [Expansion Plan](./expansion-plan.md).

---

## 5. Later

- Stabilize public APIs toward a `v1.0.0` release.
- Execute phased expansion tracks tracked in [Expansion Plan](./expansion-plan.md) only when they
  fit the dependency and bundle policy in [Architecture](./architecture.md).
- Add ADRs for decisions that are expensive to reverse (distribution model, styling engine, data
  UI boundaries, and AI UI packaging).
- Agent Skill follow-ups: well-known discovery, MCP retrieval, and a slim machine-readable
  catalog (the evaluation suite is implemented and runs in `check:docs`). Tracked in
  [Agent Skill](./agent-skill.md) §6.

---

## 6. How This Document Is Updated

- Update the **Current Snapshot** and **Shipped** tables on every release.
- Move items between **Now**, **Next**, and **Later** in the PR that starts or finishes the work.
- Link evidence (changelog, report, PR) instead of copying release notes.
- Keep dates and versions; do not rewrite history in frozen reports.

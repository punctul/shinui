# ShinUI Roadmap

> **Type:** Plan · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-11
> **Applies to:** v0.1.x
> **Canonical for:** delivery status, current priorities, candidate next work
> **Related:** [Architecture](./architecture.md) · [Review gates](./review-gates.md) · [Reports](./reports/)

This is a living document. It records what has shipped, what is being worked on now, and
candidate next steps. Items under **Next** and **Later** are candidates, not commitments.
Release notes and the authoritative change history live in each package's `CHANGELOG.md`.

---

## 1. Current Snapshot

| Item | Status |
| :--- | :--- |
| Latest release | `v0.1.0` (initial pre-1.0 release, pending publish) |
| Packages | `@punctul/core`, `@punctul/primitives`, `@punctul/shared`, `@punctul/tokens`, `shinui` CLI |
| Documentation app | Next.js 16 App Router (`apps/docs`) with guides, catalogs, playgrounds, benchmarks, and e2e/a11y/perf tests |
| Component inventory | Generated in `apps/docs/content/registry.ts` and `packages/cli/src/registry/components.json` |
| Chart suite | 16 SVG/Canvas chart families: Sparkline, Bar, Line, Area, Donut, Radar, RadialBar, Gauge, Heatmap, Funnel, Scatter, Candlestick, Treemap, Sankey, Waterfall, BoxPlot |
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
| Data UI expansion | Timeline, NumberField, OtpInput, Transfer, TreeSelect, Sankey, Waterfall and Box Plot charts, plus interactive docs playgrounds | [`packages/core/src`](../packages/core/src) · [`apps/docs/content/components`](../apps/docs/content/components) |

---

## 3. Now

- Stabilize `v0.1.x`: triage regressions, keep the e2e/a11y/performance suites green.
- Keep documentation and generated inventories in sync (`check:docs`, registry freshness).
- Keep the consumer Agent Skill references fresh with `bun run build:skill` / `check:skill`; see
  [Agent Skill](./agent-skill.md).
- Finish the internal docs standardization described in this repository's docs plan.

---

## 4. Next (candidates)

These were evaluated during the hardening effort and remain reasonable follow-ups:

1. **Shared cartesian chart shell.** Line and Area now share the internal
   `LineChartBase` engine. Next, evaluate the same approach for Bar, Scatter, and
   Candlestick without regressing runtime performance.
2. **Static modal slot split.** Move Modal/AlertDialog Header/Footer/Title into
   server files for a small client-JS win.
3. **Chart interaction reuse.** Revisit `ChartGrid`/`useChartInteraction` reuse for Scatter
   and Candlestick once a 2D closest-point strategy is available.

---

## 5. Later

- Stabilize public APIs toward a `v1.0.0` release.
- Evaluate additional chart or data-UI capabilities only when they fit the dependency and
  bundle policy in the [Architecture](./architecture.md).
- Add ADRs for decisions that are expensive to reverse (distribution model, styling engine,
  data UI boundaries).
- Agent Skill follow-ups: evaluation suite, well-known discovery, MCP retrieval, and a slim
  machine-readable catalog. Tracked in [Agent Skill](./agent-skill.md) §6.

---

## 6. How This Document Is Updated

- Update the **Current Snapshot** and **Shipped** tables on every release.
- Move items between **Now**, **Next**, and **Later** in the PR that starts or finishes the work.
- Link evidence (changelog, report, PR) instead of copying release notes.
- Keep dates and versions; do not rewrite history in frozen reports.

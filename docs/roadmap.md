# ShinUI Roadmap

> **Type:** Plan · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-24
> **Applies to:** v0.3.x
> **Canonical for:** delivery status, current priorities, candidate next work
> **Related:** [Architecture](./architecture.md) · [Expansion Plan](./expansion-plan.md) · [Review gates](./review-gates.md) · [Reports](./reports/)

This is a living document. It records what has shipped, what is being worked on now, and
candidate next steps. Items under **Next** and **Later** are candidates, not commitments.
Release notes and the authoritative change history live in each package's `CHANGELOG.md`.

---

## 1. Current Snapshot

| Item | Status |
| :--- | :--- |
| Latest release | `v0.3.0` (pre-1.0 release line across `@punctul/core`, `@punctul/primitives`, `@punctul/shared`, `@punctul/tokens`, and `shinui`; see package changelogs) |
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

---

## 3. Now

- Stabilize `v0.3.x`: triage regressions, keep the e2e/a11y/performance suites green.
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
2. **Chart interaction reuse.** Revisit `ChartGrid`/`useChartInteraction` reuse for Scatter
   and Candlestick once a 2D closest-point strategy is available.
3. **Listbox consolidation & `AlertDialog` static slots.** Evaluate deferred listbox internal
   consolidation from the [Codebase Audit](./reports/2026-11-29-codebase-audit.md) and confirm
   `AlertDialog` leverages static slot subpaths following `@punctul/core/modal/slots`.
4. **Prioritized expansion backlog.** See [Expansion Plan](./expansion-plan.md) for the
   post-`v0.3` evaluation of SaaS core gaps, DevTools/observability components, SDK-agnostic AI
   UI, selective primitives, and ecosystem multipliers.

---

## 5. Later

- Stabilize public APIs toward a `v1.0.0` release.
- Execute phased expansion tracks tracked in [Expansion Plan](./expansion-plan.md) only when they
  fit the dependency and bundle policy in [Architecture](./architecture.md).
- Add ADRs for decisions that are expensive to reverse (Track C AI UI packaging, distribution
  model, styling engine, data UI boundaries).
- Agent Skill follow-ups: evaluation suite, well-known discovery, MCP retrieval, and a slim
  machine-readable catalog. Tracked in [Agent Skill](./agent-skill.md) §6.

---

## 6. How This Document Is Updated

- Update the **Current Snapshot** and **Shipped** tables on every release.
- Move items between **Now**, **Next**, and **Later** in the PR that starts or finishes the work.
- Link evidence (changelog, report, PR) instead of copying release notes.
- Keep dates and versions; do not rewrite history in frozen reports.

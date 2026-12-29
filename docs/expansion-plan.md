# ShinUI Component & Strategic Expansion Plan

> **Type:** Plan · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-29
> **Applies to:** current release line
> **Canonical for:** component expansion backlog, industry trend evaluation, strategic positioning, and phased execution sequence
> **Related:** [Architecture](./architecture.md) · [Roadmap](./roadmap.md) · [Component & Hook Guidelines](./component-hooks.md) · [Agent Skill](./agent-skill.md) · [Review Gates](./review-gates.md)

This document records a detailed post-`v0.3.0` evaluation of ShinUI's component surface,
architecture strengths, industry trends, and proposed expansion backlog. Items listed here are
planned candidates for future minor releases, not committed API contracts until implemented and
reviewed through [Review Gates](./review-gates.md).

---

## 1. Executive Summary & Positioning

### 1.1 Baseline Re-evaluation at `v0.3.0`

The repository inventory is generated in [`apps/docs/content/registry.ts`](../apps/docs/content/registry.ts)
and [`apps/docs/content/site-stats.ts`](../apps/docs/content/site-stats.ts), and released
changes live in [`packages/core/CHANGELOG.md`](../packages/core/CHANGELOG.md) and
[`packages/primitives/CHANGELOG.md`](../packages/primitives/CHANGELOG.md). At `v0.3.0`, ShinUI
already covers the core primitive catalog alongside a full zero-dependency chart suite,
virtualized data UI, and several modern platform patterns:

- **Base UI-style `render` composition** via `TriggerRender` instead of `asChild` / `cloneElement`.
- **Zero-JS CSS progressive enhancements** already shipped: `field-sizing: content` (`autoResize`)
  in `Textarea` and `animation-timeline: scroll(root block)` (`mode="css"`) in `ScrollProgress`.
- **Static slot separation** already shipped for `Modal` (`@punctul/core/modal/slots`) alongside
  centered dialog and edge drawer skins.
- **Unified visual contract** at `v0.3.0`: Intent Channel colors (`data-color` / `--shin-c`),
  harmonized `soft` / `outline` / `ghost` variants, `ShinFieldVariant` (`default` / `filled` /
  `flush`), nested `[data-theme="light"]` / `[data-theme="dark"]` subtrees, three density scales
  (`compact` / `default` / `ultra`), and automated `check:contrast` / `check:motion` gates.
- **Dual distribution and AI readiness**: package subpaths, source-ejecting `shinui` CLI, and
  the consumer [Agent Skill](./agent-skill.md) backed by `/llms.txt` and `/md/*` docs routes.

Because the foundational primitive set is mature, the next phase should **not** chase generic
component breadth. It should close high-value SaaS workflow gaps, double down on data-dense and
developer-tooling strengths, and adopt emerging patterns selectively without inflating runtime
cost.

### 1.2 Strategic Product Positioning

> **Zero-Bloat, RSC-First React 19 UI Kit for Data-Dense, DevTools & AI Applications**

This positioning avoids competing as "another copy-paste general kit" and leans into ShinUI's
structural moat:

- **Bundle advantage:** teams building dashboards, observability consoles, admin tools, and AI
  workspaces typically stitch together separate primitive, table, virtualization, chart, and AI
  runtimes. ShinUI provides a cohesive, tree-shakeable, zero-bloat alternative.
- **RSC clarity:** static views stay server-safe while interactivity lives in explicit client
  subpaths.
- **Token-driven density:** `compact` and `ultra` densities, OKLCH themes, and dark/light
  subtrees work uniformly across tables, charts, overlays, and inspection views.

---

## 2. Industry Trend Evaluation (2025–2026)

Each major React UI and Web Platform trend is scored against the four non-negotiable pillars in
[Architecture](./architecture.md): **Platform-First**, **Minimal External Dependencies**,
**Server-by-Default (RSC)**, and **Performance Data UI**.

| Trend | Market Signal | Fit with ShinUI Pillars | Decision |
| :--- | :--- | :--- | :--- |
| **High-density SaaS & DevTools UX** | Linear, GitHub, Raycast, and Datadog workflows (faceted filter bars, floating bulk-action bars, log consoles, diff and JSON inspectors, keyboard-first navigation). | **Very high** — directly extends `DataTable`, `VirtualList`, `TreeView`, and `CodeBlock`. | **Adopt now** (primary differentiator). |
| **AI-native & agentic UI** | Dedicated UI kits for streaming threads, prompt composers, reasoning traces, tool-call inspectors, citations, and human-in-the-loop approval cards. | **High when SDK-agnostic** — composes existing primitives cleanly, but must not lock into a specific AI SDK or bundle heavy Markdown runtimes. | **Adopt selectively** (ADR-gated packaging in Phase 3). |
| **Code ownership, blocks & AI-ready registries** | Shift toward source ownership, Base UI-style composition, ready-made multi-component blocks, theme builders, and structured agent references/MCP servers. | **High** — builds directly on the existing `shinui` CLI and [Agent Skill](./agent-skill.md). | **Adopt in phases** (Phase 4 ecosystem multipliers). |
| **Declarative Web Platform APIs** | CSS Scroll-Driven Animations, CSS Anchor Positioning, Invoker Commands (`command` / `commandfor`), Customizable `<select>` (`appearance: base-select`), and React 19 View Transitions. | **High as progressive enhancement** — reduces JS where Baseline coverage supports the browser matrix. | **Adopt incrementally / monitor Baseline** (revisit [ADR 0001](./adr/0001-floating-positioning.md) when CSS Anchor Positioning reaches Baseline). |
| **Marketing / 3D / heavy motion suites & WYSIWYG editors** | Shader backgrounds, physics animations, and ProseMirror/TipTap/Lexical-scale rich-text editors. | **Poor** — conflicts with zero-bloat, data-dense, and dependency guardrails. | **Reject** (explicit anti-goal). |

---

## 3. Detailed Expansion Backlog

Every proposal below adheres to the internal-reuse policy (`@punctul/shared/*`,
`@punctul/primitives/*`, `@punctul/core/*`), zero new runtime dependencies beyond
`@floating-ui/dom` and `clsx`, and the [CSS Naming](./css-naming.md) and [Theme Tokens](./tokens.md)
contracts.

Priority definitions:
- **P0:** closes a critical workflow gap or unlocks another track.
- **P1:** high-value companion capability that rounds out a track.
- **P2:** useful polish or specialized addition after P0/P1 stabilize.

### 3.0 Overlap & reuse verdicts (resolve before implementation)

- **`SegmentedControl`:** superseded and removed; use `ToggleGroup` (`type="single"`,
  `indicator="sliding"`) for view/mode switchers and `RadioGroup` (`variant="soft"`) for form
  values.
- **`Collapsible`:** closed — `Accordion type="single"` with one item already covers single-panel
  disclosure on native `<details>`; no separate component was added.
- **`useSelection`:** extract from the existing `DataTable` selection hook and migrate
  `DataTable` onto it; do not write a parallel implementation.
- **`Rating`:** keep as P2; document the boundary against `RadioGroup` before promoting it.
- **`Prose`:** target location follows the Track C packaging ADR instead of a pre-committed
  subpath.
- **Kill criteria:** close or defer an item when a timeboxed spike shows regression in bundle,
  performance, or a11y, or when an existing component covers the use case after API review.

### 3.1 Track A — Data-Dense SaaS Core Gaps

`DataTableToolbar` currently exposes only a single search input and `Slider` supports only a
single thumb. Track A closes the most common missing SaaS form, selection, and layout workflows.

| Item | Target Subpath | Priority | RSC / Client Split | Internal Reuse | Key Scope & Acceptance Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| ~~**`FilterBar` / `FacetedFilter`**~~ | *removed* | — | — | — | Closed: filtering is app-shaped; compose `Popover`/`Combobox`/`Input`/`Badge` directly; no core filter builder ships. |
| **`ActionBar`** | `@punctul/core/action-bar` | P0 | Client island | `usePresence`, `useHotkey`, `Button`, `Separator` | Floating bottom bulk-selection toolbar for `DataTable` / `VirtualList`; displays selected count, bulk actions slot, Escape-to-clear, respects reduced motion. |
| **`TagInput`** | `@punctul/core/tag-input` | P0 | Client island | `useControllableState`, `Badge`, `KEYS`, `useField` tokens | Free-form chip input complementing `Combobox` (`multiple`); delimiter split (Enter/comma), paste tokenization, Backspace removal, per-tag validation, `name` hidden input support. |
| **`RangeSlider`** | `@punctul/core/slider` (dual-thumb extension) | P1 | Client island | `clamp` (`@punctul/shared/math`), `useControllableState`, existing Slider CSS/tokens | Dual-thumb `[min, max]` filtering for price, metric, or numeric bounds; preserves native `<input type="range">` semantics, RTL inversion, and min-gap enforcement. |
| **`ButtonGroup`** | `@punctul/core/button-group` | P1 | RSC | `Button` | Joined borders/radii driven by CSS data attributes (`orientation`). `SplitButton` closed: compose `Button` + `DropdownMenu`. |
| **`Collapsible`** | `@punctul/core/collapsible` | P1 | RSC default (`<details>`) + optional controlled client mode | CSS Grid `0fr → 1fr` disclosure pattern from `Accordion` | Standalone single-panel disclosure for sidebars, advanced form options, and filter groups — distinct from multi-item `Accordion`. |
| **`SegmentedControl`** | *removed* | — | — | Superseded by `ToggleGroup` (`type="single"`, `indicator="sliding"`) | Closed: no separate component ships; `ToggleGroup` covers view/mode switches and `RadioGroup` (`variant="soft"`) covers form values. |
| ~~**`Banner`**~~ | *removed* | — | — | — | Closed: use `Alert` with `AlertTitle`/`AlertDescription`; workspace notices are an app-level composition. |
| **`Rating`** | `@punctul/core/rating` | P2 | RSC read-only + native radio interactive mode | Native `<input type="radio">`, `useControllableState` | Half/whole step display and keyboard-accessible rating input with minimal client JS. |

### 3.2 Track B — DevTools, Observability & Data Inspection

Track B turns ShinUI's virtualization, token system, and lightweight syntax highlighting into
purpose-built engineering UI components that most mainstream UI kits omit.

| Item | Target Subpath | Priority | RSC / Client Split | Internal Reuse | Key Scope & Acceptance Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **`LogViewer`** | `@punctul/core/log-viewer` | P0 | Client | `VirtualList`, `useStickToBottom`, `Badge`, `Input`, ANSI SGR parser in `@punctul/shared` | Virtualized streaming console for CI/CD, server logs, and agent traces; live-tail auto-follow with manual scroll pause, level filters (`debug`/`info`/`warn`/`error`), search highlighting, copy line/range. |
| **`DiffViewer`** | `@punctul/core/diff-viewer` | P0 | RSC static diff + client toggle/expand wrapper | Pure-TS Myers/LCS line diff in `@punctul/shared`, `CodeBlock` `micro-highlighter`, `VirtualList` for large diffs | Unified and split views, collapsed unchanged hunks with expand controls, accessible line-change labels, token-styled additions/removals for code review, config audits, and AI patch previews. |
| **`JsonViewer`** | `@punctul/core/json-viewer` | P1 | Client | `TreeView`, `VirtualList`, `useClipboard` | Collapsible deep object/payload inspector, lazy node expansion, key/value search, copy JSON path or serialized value, semantic token coloring. |
| **`SortableList`** | `@punctul/core/sortable-list` | P2 | Client | Pointer Events, `useFlipTransition`, `KEYS`, `useControllableState` | Lightweight accessible reorderable list with keyboard reorder (`Space` + `ArrowUp` / `ArrowDown`) and live-region announcements — zero `@dnd-kit`. |

### 3.3 Track C — AI & Agentic UI Suite (SDK-Agnostic)

> [!NOTE]
> **Closed on 2026-12-29:** `PromptComposer`, `Conversation`/`Message`, `ToolCall`/`ApprovalCard`,
> and `Citation`/`SourceList` will not be built, because the shadcn ecosystem now covers them. The
> current priority is the server-first data grid ([Roadmap](./roadmap.md) §3). The text below is
> kept as the record of the earlier evaluation.

> [!IMPORTANT]
> **Pre-Implementation Architecture Gate (ADR Required):** Before writing any Track C component,
> author an ADR deciding whether AI components ship as `@punctul/core/*` subpaths or inside a
> dedicated `@punctul/ai` workspace package. Compare:
>
> - **Bundle & conceptual isolation:** keeping `@punctul/core` focused on foundational UI vs
>   co-locating everything under one package namespace.
> - **CLI ejection cohesion:** how `shinui add` resolves cross-package dependencies and registry
>   grouping.
> - **Versioning cadence:** whether fast-evolving agentic UI patterns should version independently
>   from stabilized `v1.0` core components.

All Track C components **must remain 100% backend- and SDK-agnostic** (plain TypeScript data
structures and callbacks; zero runtime coupling to any AI SDK, router, or streaming protocol).

| Item | Target Location | Priority | RSC / Client Split | Internal Reuse | Key Scope & Acceptance Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **`PromptComposer`** | Subpath per Track C ADR | P0 | Client | `Textarea` (`autoResize` via `field-sizing: content`), `useFilePicker`, `Dropzone`, `Badge`, `Button`, `KEYS` | Auto-growing composer with file/context attachment chips, model/mode selector slot, submit vs stop-streaming controls, `Enter` / `Shift+Enter` rules, and optional `/` command trigger hook. |
| **`Conversation` & `Message`** | Subpath per Track C ADR | P0 | RSC static transcript + client live container | `VirtualList` (optional long threads), `useStickToBottom`, `useClipboard`, `Button`, `Avatar` | Streaming-safe message feed, jump-to-latest trigger, role alignment slots, message action bar (copy, regenerate, edit), and branch switcher (`1 / N`). |
| **`Prose`** | Subpath per Track C ADR | P1 | RSC-safe | `Typography` tokens, `CodeBlock`, `Table`, `List` | Token-styled container for rendered rich text / Markdown with slot overrides so consumers plug in their own parser — avoids bundling a heavy GFM parser or expanding XSS surface. |
| ~~**`ReasoningPanel`**~~ | *removed* | — | — | — | Closed: compose native `<details>` + `StatusIndicator` or use `Accordion`. |
| **`ToolCall` & `ApprovalCard`** | Subpath per Track C ADR | P1 | Static display RSC + interactive approval client | `StatusIndicator`, `CodeBlock`, `JsonViewer`, `Card`, `Button` | Tool execution lifecycle (`queued \| running \| succeeded \| failed \| awaiting-approval`), structured argument/result inspection, and human-in-the-loop approve/deny with optional reason input. |
| **`Citation` & `SourceList`** | Subpath per Track C ADR | P2 | RSC inline pill + `HoverCard` client preview | `HoverCard`, `Badge`, `List` | Inline numeric source reference with hover excerpt preview and deduplicated bibliography list. |

### 3.4 Track D — Selective Primitives, Web Platform & Ecosystem

#### Selective Primitives

Per [Component & Hook Guidelines](./component-hooks.md), hooks are added to `@punctul/primitives`
only when they are domain-agnostic and serve multiple consumers:

| Hook | Target Subpath | Priority | Rationale |
| :--- | :--- | :---: | :--- |
| **`useStickToBottom`** | `@punctul/primitives/performance` | P0 | Shared scroll-pinning engine for streaming feeds (`LogViewer` and `Conversation`): follows appended content until the user scrolls up, exposes `isAtBottom` and `scrollToBottom()`. |
| **`useSelection`** | `@punctul/primitives/state` | P1 | Unified single/multi/`Shift+Click` range/select-all selection state reusable across `DataTable`, `VirtualList`, and `TreeView`. |
| **`useHotkey` key sequences** | `@punctul/primitives/a11y` (extension) | P2 | Adds timed chord/sequence matching (e.g. `g d`) for keyboard-first SaaS navigation without adding a separate hook. |

> [!WARNING]
> **Do Not Re-Add Removed Native-API Wrappers:** `packages/primitives/CHANGELOG.md` documents
> deliberate removals of thin wrappers that native APIs or existing components supersede:
> `useCounter`, `usePrevious`, `useSet`, `useThrottle`/`useThrottledCallback`, `useIdle`,
> `useMutationObserver`, `useOnlineStatus`, `useWindowSize`, `useEventListener`, `useFocusTrap`,
> `useSessionStorage`, and `useViewTransition`. Do not re-introduce them unless an ADR documents
> a concrete SSR or cross-component need.

#### Web Platform Progressive Enhancements

1. **CSS Scroll-Driven Animations:** apply `animation-timeline: scroll()` (matching the pattern
   already shipped in `ScrollProgress`) to `ScrollArea` edge shadows and `DataTable` sticky-header
   elevation with zero JavaScript scroll listeners.
2. **CSS Anchor Positioning watch:** monitor `anchor-name` / `position-anchor` /
   `position-try-fallbacks` Baseline coverage. When support meets ShinUI's browser matrix alongside
   exit-animation hooks, evaluate superseding [ADR 0001](./adr/0001-floating-positioning.md) with a
   new ADR (do not edit ADR 0001 in place).
3. **Invoker Commands & Customizable `<select>` watch:** track `command` / `commandfor` and
   `appearance: base-select` for progressive simplification of declarative dialog triggers and
   native select skins.

#### Ecosystem & Adoption Multipliers

- **CLI Blocks (`shinui add block/<name>`):** composable, ejection-ready multi-component recipes
  demonstrating ShinUI end-to-end (Dashboard Shell, Faceted DataTable + Bulk Actions,
  Observability Log Console, AI Workspace, Server Action Settings Form).
- **Interactive OKLCH Theme Studio (`apps/docs`):** live tuning of brand hue/chroma, radius, and
  density across real `DataTable`, chart, overlay, and form previews, exporting copy-ready
  `tokens.css`.
- **W3C DTCG Token Export (`@punctul/tokens`):** optional JSON export aligned with the W3C Design
  Tokens Community Group format for Figma and multi-platform pipelines.
- **AI-First Consumption Follow-ups:** tracked canonically in [Agent Skill](./agent-skill.md) §6
  (agent evaluation suite, well-known discovery, slim machine-readable catalog manifest, and
  read-only MCP server gated on evaluation evidence). Do not duplicate those specifications here.

### 3.5 Implementation status (2026-12-26)

| Track | Status | Delivered in this working tree | Deferred |
| :--- | :--- | :--- | :--- |
| **Track A — SaaS core** | Partial | `RangeSlider`; `FilterBar`/`FacetedFilter`, `SplitButton`, `Banner`/`BannerDismiss`, `Collapsible`, and `SegmentedControl` closed | `ActionBar`, `TagInput`, `ButtonGroup`, `Rating` |
| **Track B — DevTools** | Partial (`LogViewer`, `DiffViewer` added 2026-12-29) | `useStickToBottom`, `useSelection` (DataTable shares it), `@punctul/shared/ansi`, `@punctul/shared/diff` | `LogViewer`, `DiffViewer`, `JsonViewer`, `SortableList` |
| **Track C — AI UI** | Deferred | `ReasoningPanel` closed | `PromptComposer`, `Conversation`/`Message`, `Prose`, `ToolCall`/`ApprovalCard`, `Citation`/`SourceList` |
| **Track D — Primitives & ecosystem** | Partial | OKLCH Theme Studio, W3C DTCG export, Agent Skill evaluation suite | CLI blocks; well-known discovery, MCP retrieval, slim catalog manifest ([Agent Skill](./agent-skill.md) §6) |

Deferred by decision: 2D chart interaction reuse for Scatter/Candlestick, deferred listbox
consolidation, and `useHotkey` key sequences.

---

## 4. Phased Execution Roadmap & Technical Debt Integration

```mermaid
flowchart LR
    P1["Phase 1\nSaaS Core & Cleanup\n• ActionBar, TagInput, faceted-table block\n• RangeSlider, ButtonGroup, Collapsible"]
    P2["Phase 2\nDevTools & Observability\n• useStickToBottom, useSelection\n• LogViewer, DiffViewer\n• JsonViewer, SortableList"]
    P3["Phase 3\nAI & Agentic UI\n• Packaging ADR (core vs @punctul/ai)\n• PromptComposer, Conversation, Prose\n• ToolCall, ApprovalCard, Citation"]
    P4["Phase 4\nAPI Freeze & Ecosystem\n• Public API stabilization\n• CLI Blocks & OKLCH Theme Studio\n• DTCG export & Agent Skill §6 follow-ups"]
    P1 --> P2 --> P3 --> P4
```

| Phase | Target Scope | Key Prerequisites / Paired Debt | Exit Gate |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Track A P0/P1 (`ActionBar`, `TagInput`, `faceted-table` block, `RangeSlider`, `ButtonGroup`, `Collapsible`), P2 as capacity allows. | [Roadmap](./roadmap.md) consolidation decisions applied (`AlertDialog` static slots shipped; shared cartesian shell closed; 2D chart interaction and deferred listbox consolidation from the [Codebase Audit](./reports/2026-11-29-codebase-audit.md) are timeboxed follow-ups that do not gate Phase 1). | All new subpaths pass full quality gates, Playwright a11y/interaction specs, CLI eject smoke test, and Agent Skill refresh. **Status: partial — `RangeSlider` delivered; `ActionBar`, `TagInput`, `ButtonGroup`, and `Rating` remain deferred.** |
| **Phase 2** | `useStickToBottom`, `useSelection`, Track B (`LogViewer`, `DiffViewer`, `JsonViewer`, `SortableList`), and Scroll-Driven Animation polish on `ScrollArea` / `DataTable`. | Pure-TS ANSI SGR and Myers/LCS line-diff helpers added to `@punctul/shared` with unit coverage and zero dependencies. | Large-dataset scroll/render benchmarks pass without regression; virtualized logs/diffs verified for keyboard and screen-reader usability. **Status: partial — shared hooks/helpers delivered; viewers remain deferred, alongside scroll-driven polish.** |
| **Phase 3** | Track C (`PromptComposer`, `Conversation`/`Message`, `Prose`, `ToolCall`/`ApprovalCard`, `Citation`/`SourceList`). | Approved ADR deciding `@punctul/core/*` vs `@punctul/ai`, plus `LogViewer`/`JsonViewer`/`useStickToBottom` ready for reuse. | SDK-agnostic mock-streaming demos work with 0 new runtime deps; static transcripts render as RSC; `Prose` ships without a bundled Markdown runtime. **Status: deferred — Track C components remain unshipped; only the `ReasoningPanel` closure landed.** |
| **Phase 4** | Public API stabilization, CLI Blocks, OKLCH Theme Studio, W3C DTCG export, and gated [Agent Skill](./agent-skill.md) §6 items. | Phases 1–3 APIs exercised in `apps/docs` dogfooding and changeset review. | Full `bun run test:e2e`, `check:packages`, `check:exports`, `check:docs`, and published release checklist complete. **Status: partial — Theme Studio, DTCG export, and eval suite delivered; blocks and discovery/MCP items remain deferred.** |

---

## 5. Explicit Anti-Goals & Guardrails

- **No WYSIWYG / rich-text editor runtime:** do not bundle TipTap, Lexical, or ProseMirror; ship
  only the styling/slot container (`Prose`).
- **No marketing, 3D, or shader suites:** keep motion compositor-driven, token-backed, and
  reduced-motion safe.
- **No AI SDK or backend framework lock-in:** accept plain data structures and callbacks only.
- **No unapproved runtime dependencies:** `@floating-ui/dom` and `clsx` remain the only external
  runtime dependencies unless an ADR explicitly grants an exception.
- **No re-adding removed thin native-API hooks:** respect the deliberate removals recorded in
  [`packages/primitives/CHANGELOG.md`](../packages/primitives/CHANGELOG.md).

---

## 6. Execution Protocol (Definition of Done per Item)

Every component or hook pulled from this plan follows the mandatory checklist in
[`AGENTS.md`](../AGENTS.md) §3.4 and the verification gates in [Review Gates](./review-gates.md):

1. **Manifests:** run `bun run gen` for the subpath export and CSS import, and update bundle-budget
   guards if applicable.
2. **CSS contracts:** follow [CSS Naming](./css-naming.md) and [Theme Tokens](./tokens.md)
   (`var(--shin-*)`, no raw typography/color/layer literals, no `!important`).
3. **CLI registry:** `bun run gen` rebuilds it; verify the ejection smoke tests pass.
4. **Docs playground & metadata:** add `doc.ts` and `playground.tsx` under `apps/docs/content/`,
   register the slug in `apps/docs/content/nav.ts`, and run
   `bun run --cwd apps/docs build:content-registry`.
5. **Agent Skill & quality gates:** run `bun run build:skill`, then pass `bun run typecheck`,
   `bun run test:unit`, `bun run lint`, `bun run build`, `bun run check:docs`, `bun run check:rules`,
   and targeted Playwright e2e/a11y checks for affected routes.

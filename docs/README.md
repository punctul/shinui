# ShinUI Documentation

> **Type:** Index · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-25
> **Applies to:** v0.4.x
> **Canonical for:** documentation navigation, document lifecycle, and writing conventions
> **Related:** [Architecture](./architecture.md) · [Composition](./composition.md) · [Roadmap](./roadmap.md) · [Review Gates](./review-gates.md)

This directory contains **internal engineering documentation**: architecture, standards, plans,
and historical reports. Public product documentation, API references, playgrounds, and
benchmarks live in the docs app under [`apps/docs`](../apps/docs).

---

## 1. Documentation Map

| Document | Type | Status | Canonical for | Last reviewed |
| :--- | :--- | :--- | :--- | :--- |
| [Architecture](./architecture.md) | Architecture | Active | System design, package boundaries, RSC policy, platform strategy | 2026-12-24 |
| [Roadmap](./roadmap.md) | Plan | Active | Delivery status, current priorities, candidate next work | 2026-12-24 |
| [Expansion Plan](./expansion-plan.md) | Plan | Active | Component expansion backlog, trend evaluation, and post-v0.3 strategic direction | 2026-12-24 |
| [Agent Rules Index](./agent-rules.md) | Guide | Active | Navigation to `AGENTS.md` and `.agents/rules/*` | 2026-10-31 |
| [Agent Skill](./agent-skill.md) | Guide | Active | Consumer Agent Skill source, generation, distribution, and deferred agent tooling | 2026-12-11 |
| [Review Gates](./review-gates.md) | Guide | Active | Human review checklist, gate commands, merge criteria | 2026-10-31 |
| [GitHub Packages](./github-packages.md) | Guide | Active | Registry configuration, release workflow, consumer authentication | 2026-12-03 |
| [Testing](./testing.md) | Guide | Active | Test commands, Bun pin, CI timeouts, hang diagnosis | 2026-12-03 |
| [Component & Hook Guidelines](./component-hooks.md) | Guide | Active | Hook extraction, package boundaries, structured-slice APIs | 2026-10-21 |
| [Composition Conventions](./composition.md) | Guide | Active | Children/subcomponent/slot/render-prop conventions, escape hatches, overlap decisions | 2026-12-25 |
| [CSS Naming](./css-naming.md) | Guide | Active | Class naming, data attributes, density values, keyframes | 2026-10-21 |
| [Theme Tokens](./tokens.md) | Guide | Active | Token architecture, OKLCH palette, density scales, Tailwind bridge | 2026-10-31 |

### Architecture Decision Records

| Decision | Status | Scope |
| :--- | :--- | :--- |
| [0002 — Server grid boundary](./adr/0002-server-grid-boundary.md) | Active | URL state, server-safe query parsing, `rowCount` server mode |
| [0001 — Anchored floating surfaces](./adr/0001-floating-positioning.md) | Active | `@floating-ui/dom` + `useDismiss`/`usePresence` instead of the native Popover API |

### Reports (frozen snapshots)

| Report | Snapshot | Status | Scope |
| :--- | :--- | :--- | :--- |
| [Codebase Audit — Dead Code & Maintainability](./reports/2026-11-29-codebase-audit.md) | Working tree 2026-11-29 | Frozen | Dead code, duplication, maintainability hotspots, coverage, packaging |
| [Architecture Evaluation](./reports/2026-10-01-architecture-evaluation.md) | v0.1.0-beta | Frozen | Competitive positioning, platform rationale, risk matrix |
| [Implementation Plan](./reports/2026-10-01-implementation-plan.md) | v0.1.0-beta | Frozen | Original phased plan, monorepo baseline, delivery assumptions |
| [Optimization & Hardening](./reports/2026-10-01-optimization-hardening.md) | v0.1.0-beta | Frozen | Correctness, a11y, performance, bundle, and edge-case changes |

---

## 2. Start Here

- New to the codebase? Read [Architecture](./architecture.md), then
  [`AGENTS.md`](../AGENTS.md) for coding rules.
- Contributing? Read [`CONTRIBUTING.md`](../CONTRIBUTING.md) and
  [Review Gates](./review-gates.md).
- Looking for a component or hook API? Use the docs app (`apps/docs`) or the generated
  registry in `apps/docs/content/registry.ts`.
- Looking for what changed? Use each package's `CHANGELOG.md` and the frozen reports above.

---

## 3. Document Types

| Type | Purpose | Lifecycle |
| :--- | :--- | :--- |
| **Index** | Navigation and conventions | Active; update when documents move. |
| **Architecture** | Normative system design | Active; review on architecture changes and minor releases. |
| **Guide** | Normative how-to standard | Active; review when the related code or tooling changes. |
| **Plan** | Living roadmap and status | Active; update every release. |
| **Report** | Point-in-time evidence | **Frozen**; do not rewrite facts after publication. |
| **ADR** (if added) | Irreversible decisions | Immutable; supersede with a new ADR. |

Statuses: `Draft`, `Active`, `Frozen`, `Superseded`, `Archived`.

---

## 4. Writing Conventions

Every document must start with a metadata block:

```md
> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** YYYY-MM-DD
> **Applies to:** v0.4.x
> **Canonical for:** the topics this document owns
> **Related:** [..](./..) · [..](./..)
```

Rules:

1. **One canonical source per topic.** Other documents link to it instead of copying
   normative rules, commands, or thresholds.
2. **Relative links only.** Never use `file:///`, `/Users/...`, or absolute repository paths.
3. **Do not embed full source files.** Link to the source of truth; keep only minimal,
   illustrative snippets.
4. **No volatile numbers in active docs.** Component counts and test counts belong in
   generated registries or frozen reports with a date/commit.
5. **Reports are immutable.** Add a new dated report or a changelog entry instead of editing
   historical evidence. Link fixes and editorial notes are allowed.
6. **One H1 per document.** Use ATX headings (`#`, `##`, `###`).
7. **English for repository docs.** Public docs content is managed in `apps/docs`.
8. **Superseded documents** require a `Superseded by:` line and should be archived after one
   release.

### When to Update Docs

- Public API, package exports, or entrypoints change → update [Architecture](./architecture.md)
  and the docs app.
- Commands, CI, or quality gates change → update [Review Gates](./review-gates.md) and
  [`CONTRIBUTING.md`](../CONTRIBUTING.md).
- Release or milestone changes → update [Roadmap](./roadmap.md) and package changelogs.
- Token or CSS contract changes → update [Theme Tokens](./tokens.md) or [CSS Naming](./css-naming.md).
- Historical work is completed → add a frozen report under `docs/reports/`.

### Adding a Document

1. Choose the type and a lowercase kebab-case filename.
2. Add the metadata block and a `Related` section.
3. Link it from the relevant section of this index.
4. Run `bun run check:docs`.
5. If the document supersedes another, add the `Superseded by:` link and archive the old one.

---

## 5. Validation

`bun run check:docs` verifies:

- no `file:///` or absolute paths;
- all relative links resolve;
- required metadata and valid statuses;
- unique, correctly named files;
- reports have a date and commit/version;
- this index links every active document;
- every CLI-ejectable hook has a docs page and the hook's exported options/returns appear in
  its reference tables (`scripts/check-hook-docs.ts`);
- every component's own props appear in its docs reference table, with no stale documented
  props and no documented group left without a matching Props type or export
  (`scripts/check-component-docs.ts --strict`);
- generated Agent Skill API references match `doc.ts` and every component/hook has exactly one
  reference (`apps/docs/scripts/build-agent-skill.ts --check`).

The check runs in CI and in the lefthook pre-commit hook. `bun run check:widths` separately
enforces the semantic container scale (`max-w-page`, `max-w-content`, …) and rejects
`max-w-xs/sm/…`, numeric, and arbitrary widths in app code. `bun run check:tokens` verifies
that every TS scale and Tailwind mapping points at a real `tokens.css` definition, rejects raw
typography/layer literals in component CSS, and rejects default typography utilities in
`apps/docs` so any intentional utility use stays on the namespaced
`text-shin-*` / `leading-shin-*` / `tracking-shin-*` bridge.
`bun run check:dogfood` enforces component-first styling across consumer-app source roots:
visual Tailwind utilities belong in demos/bespoke consumer UI, not in the docs app shell.

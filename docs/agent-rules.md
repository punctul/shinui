# Agent Rules Index

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-10-31
> **Applies to:** v0.1.x
> **Canonical for:** navigation to the agent rules (not the rules themselves)
> **Related:** [Architecture](./architecture.md) · [Review gates](./review-gates.md) · [Documentation Index](./README.md)

This page is an index only. The normative rules live in the root [`AGENTS.md`](../AGENTS.md)
and the modular files under [`.agents/rules/`](../.agents/rules/). Do not copy rule text into
this page; update the canonical file and keep this table in sync.

---

## 1. Canonical Sources

| Scope | Canonical source | Notes |
| :--- | :--- | :--- |
| All agent behavior | [`AGENTS.md`](../AGENTS.md) | Single source of truth; read this first. |
| Gemini / Antigravity | [`GEMINI.md`](../GEMINI.md) | Pointer to `AGENTS.md` for tools that require a Gemini-specific file; it carries no rule text. |
| GitHub Copilot | [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) | Condensed repo-wide entrypoint; path-scoped files under [`.github/instructions/`](../.github/instructions/) defer to `AGENTS.md`. |
| Git safety | [`AGENTS.md`](../AGENTS.md) §7 and [`.agents/rules/06_git_workflow.md`](../.agents/rules/06_git_workflow.md) | Never commit or push automatically. |
| Internal reuse | [`.agents/rules/07_reuse_existing_primitives.md`](../.agents/rules/07_reuse_existing_primitives.md) | Audit existing primitives before writing new logic. |

## 2. Modular Rules

| # | Rule | File |
| :---: | :--- | :--- |
| 01 | React 19 standards, RSC split, Web Platform APIs | [`.agents/rules/01_rsc_and_react19.md`](../.agents/rules/01_rsc_and_react19.md) |
| 02 | Pure Bun stack and TypeScript 7.0 | [`.agents/rules/02_bun_and_typescript7.md`](../.agents/rules/02_bun_and_typescript7.md) |
| 03 | Performance data UI (list, table, chart) and hooks | [`.agents/rules/03_performance_data_ui.md`](../.agents/rules/03_performance_data_ui.md) |
| 04 | Styling, tokens, density, and accessibility | [`.agents/rules/04_styling_and_a11y.md`](../.agents/rules/04_styling_and_a11y.md) |
| 05 | Pull request review gates | [`.agents/rules/05_pr_review_guidelines.md`](../.agents/rules/05_pr_review_guidelines.md) |
| 06 | Git workflow and source safety | [`.agents/rules/06_git_workflow.md`](../.agents/rules/06_git_workflow.md) |
| 07 | Internal reuse first | [`.agents/rules/07_reuse_existing_primitives.md`](../.agents/rules/07_reuse_existing_primitives.md) |

## 3. Enforcement

- Git hooks and CI run the quality gates listed in [Review Gates](./review-gates.md).
- `bun run check:dogfood` enforces consumer-app dogfooding and component-first styling
  (Rule 04 §3) across every `apps/*` source root.
- `bun run check:docs` validates documentation links, metadata, and hook API parity.
- Agents must run the Definition of Done in [`AGENTS.md`](../AGENTS.md) before reporting a
  task complete; do not commit or push unless the user explicitly asks.

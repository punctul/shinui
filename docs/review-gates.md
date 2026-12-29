# Review Gates

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-11
> **Applies to:** v0.4.x
> **Canonical for:** human review checklist and gate commands
> **Related:** [Architecture](./architecture.md) · [Agent Rules Index](./agent-rules.md) · [`.agents/rules/05_pr_review_guidelines.md`](../.agents/rules/05_pr_review_guidelines.md) · [`CONTRIBUTING.md`](../CONTRIBUTING.md)

This page is the human-facing summary of the review gates. The detailed agent-facing rules
live in [`.agents/rules/05_pr_review_guidelines.md`](../.agents/rules/05_pr_review_guidelines.md);
if the two ever differ, update both in the same PR.

---

## 1. The Seven Gates

| Gate | Severity | Blocks merge when |
| :--- | :---: | :--- |
| **1. Dependency & tree-shaking discipline** | 🔴 Critical | A new runtime dependency is added (except the approved `@floating-ui/dom`), or a monolithic barrel compromises tree-shaking. |
| **2. RSC & server boundaries** | 🔴 Critical | `'use client'` leaks into a static component, a client island is not isolated, `formAction` is dropped, or a hydration mismatch is introduced. |
| **3. Internal reuse first** | 🔴 Critical | The PR reinvents an existing `@punctul/primitives` hook, `@punctul/shared` utility, or hardcodes tokens instead of using `var(--shin-*)`. A consumer app (`apps/*`) re-implements a shipped component or hook with raw HTML, ad-hoc visual Tailwind utilities, `shin-*` class strings, or manual listeners instead of dogfooding ShinUI. |
| **4. Code quality & patterns** | 🟡 High | Boolean-prop proliferation, effect abuse, leaked listeners/timers, unstable identities, or legacy React APIs (`forwardRef`, `defaultProps`, `cloneElement`). |
| **5. Performance & math** | 🟡 High | Layout thrashing, render-loop work, O(N²) hot paths, unnecessary re-renders, or missing downsampling for dense chart data. |
| **6. Web platform & a11y** | 🟡 High | Custom JavaScript replaces native `<dialog>`/Popover/`<details>`, keyboard paths are missing, ARIA is incorrect, or focus is lost. |
| **7. TypeScript 7 & Bun tests** | 🟡 High | `any` is introduced, `bun run typecheck` fails, tests fail, or new behavior lacks coverage. |

### Gate 1 note: RSC boundaries & measurements

Static server components must add **0 KB client JavaScript**. Verify this through the RSC
boundary tests and the actual build output.

---

## 2. Gate Commands

The canonical test commands, Bun pin, CI layout, and hang diagnosis live in
[Testing](./testing.md).

Run from the repository root:

```bash
bun run lint
bun run check:workflows
bun run typecheck
bun run test:unit            # or: bun run test:coverage
bun run build
bun run check                # every repository gate below; run after the build
```

`bun run check` runs the gates listed in [`scripts/check-all.ts`](../scripts/check-all.ts): generated
manifests, agent rules, exports, packages, circular dependencies, Node interop, CSS dependencies,
the token, color, contrast, motion, spacing and width contracts, dogfooding, docs, and gzip size budgets. CI and the
pre-push hook call the same command. Run one gate with `bun run check:<name>`.

For docs-app changes, also run:

```bash
bun run --filter @punctul/docs build:content-registry
bun run build:docs
```

### E2E scope

Run the smallest Playwright scope that covers the change. Full a11y is the most expensive
local check: it opens every documented route, waits for hydration, and runs axe over the DOM.
Do not run the full suite after every edit.

```bash
# Iteration / pre-commit: changed routes or components only.
bun run test:e2e:smoke -- -g "/docs/getting-started|/docs/architecture"
bun run test:e2e:a11y -- -g "/docs/getting-started|/docs/architecture"
bun run test:e2e:interactions -- -g "dialog|popover"
bun run test:e2e:perf             # only when VirtualList/DataTable/TreeView changes

# Pre-merge / release, or after broad docs shell/routing/token changes.
bun run test:e2e

# Opt-in visual regression, generated on the CI-matched platform.
bun run test:e2e:visual
```

Visual baselines are Linux-only. Generate or refresh them with the **Visual Baselines**
GitHub Actions workflow (`workflow_dispatch`), which opens or updates a pull request targeting
the selected branch (and also uploads the `visual-baselines-linux` artifact if manual download is
needed). Do not commit baselines produced on macOS or Windows. Once Linux baselines are
committed, CI runs the visual spec automatically.

Use `--project=desktop-chromium` (already the default in the targeted scripts) and lower
`--workers` when running locally on a constrained machine.

CI (`.github/workflows/ci.yml`) and lefthook run these gates where configured. A local pass
does not guarantee CI parity if the lockfile or generated registry is stale; regenerate and
commit generated files when the source changes.

---

## 3. Review Workflow

1. **Dependency & package scan.** Inspect `package.json` and `bun.lock` diffs. Confirm no new
   runtime dependency and that every new subpath has `types`, `import`, and `require`.
2. **Type check.** Run `bun run typecheck` (project references + scripts + docs app).
3. **Tests.** Run the focused test file while iterating, then the full suite before approval.
4. **Build & gates.** Run `bun run build` and the `check:*` commands above.
5. **Docs check.** Run `bun run check:docs`; update architecture/guides/roadmap when behavior,
   commands, package boundaries, or public APIs change. After a public `doc.ts` change, run
   `bun run build:skill` so the consumer Agent Skill references stay current.
6. **Structural inspection.** Verify RSC directives, token usage, a11y attributes, keyboard
   paths, and data-array immutability.

---

## 4. Common Review Requests

> **RSC split required.** This component has no state, effects, or browser APIs. Remove
> `'use client'` and move the interaction into a dedicated client entrypoint (for example
> `@punctul/core/button/interactive`).

> **Type safety violation.** Replace `any` with `unknown` plus narrowing, or use a constrained
> generic such as `<TData extends Record<string, unknown>>`.

> **Reuse existing primitives.** Use `useControllableState`, `useDismiss`, `useRovingFocus`,
> `useVirtualList`, or the shared math/DOM helpers instead of reimplementing them. See
> [`AGENTS.md`](../AGENTS.md) §1.6.

> **Dogfood ShinUI components.** The docs app must consume `@punctul/core` components and
> `@punctul/primitives` hooks instead of raw `<button>`/`<dialog>`, `shin-*` class strings,
> `overflow-y-auto`, or manual scroll/storage listeners. Replace with the equivalent component
> or justify with an inline `// shinui-dogfood: allow …` comment. See
> [`.agents/rules/07_reuse_existing_primitives.md`](../.agents/rules/07_reuse_existing_primitives.md) §5.

> **Docs impact missing.** Update the relevant page under `docs/` and run
> `bun run check:docs` when the change affects architecture, commands, package boundaries, or
> documented behavior.

> **Docs playground/metadata missing.** Any change to a public component's props, defaults,
> visual states, or behavior must update both its `apps/docs/content/components/<slug>/playground.tsx`
> and `doc.ts` in the same change, then run `bun run --cwd apps/docs build:content-registry` and
> `bun run check:docs`.

---

## 5. Related Documentation

- [Architecture](./architecture.md)
- [Component & Hook Guidelines](./component-hooks.md)
- [CSS Naming](./css-naming.md)
- [Theme Tokens](./tokens.md)
- [`CONTRIBUTING.md`](../CONTRIBUTING.md)
- [`.github/PULL_REQUEST_TEMPLATE.md`](../.github/PULL_REQUEST_TEMPLATE.md)

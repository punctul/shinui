# Contributing to ShinUI

Thanks for helping improve ShinUI. This monorepo uses a **Pure Bun stack** — please run everything through `bun`.

## Setup

```bash
bun install
bun run build     # required before tests: cross-package imports resolve to dist
bun run test:unit
bun run typecheck
bun run lint
bun run check:workflows
bun run check:docs
bun run check:widths
bun run check:tokens
bun run check:dogfood
```

While iterating on packages, `bun run dev` rebuilds changed packages (and their dependents) in
watch mode; run `bun run dev:docs` in a second terminal for the docs app.

The canonical test commands, Bun pin, CI layout, and hang diagnosis live in
[docs/testing.md](docs/testing.md).

Git hooks (Lefthook) run Biome + file-scoped checks on commit, and build + typecheck + tests +
quality checks on push.

### End-to-end tests

```bash
bunx playwright install chromium   # once
```

Run the smallest Playwright scope that covers your change. The full suite starts multiple
Chromium workers, loads every docs route, and runs axe across the whole docs app — reserve it
for broad shell/routing changes, pre-merge verification, and releases.

```bash
# Iteration / pre-commit: target the routes or components you changed.
bun run test:e2e:smoke -- -g "/docs/getting-started|/docs/architecture"
bun run test:e2e:a11y -- -g "/docs/getting-started|/docs/architecture"
bun run test:e2e:interactions -- -g "dialog|popover"
bun run test:e2e:perf             # only when VirtualList/DataTable/TreeView changes

# Pre-merge / release: full docs-app suite.
bun run test:e2e

# Opt-in visual regression; generate baselines on the CI-matched platform.
bun run test:e2e:visual
```

Full a11y is the most expensive local check because it hydrates every documented page and
runs axe over the DOM. Do not run full `test:e2e` after every edit.

## Non-negotiable principles

Read [`AGENTS.md`](AGENTS.md) for the full rules. The short version:

1. **Web Platform first** — prefer `<dialog>`, Popover API, `<details name>`, native form validation before JavaScript. No heavy third-party runtimes (Radix, React Aria, Zag.js, Recharts, TanStack Table).
2. **Server by default** — never add `'use client'` to static components. Interactivity goes into dedicated client sub-components.
3. **Internal reuse first** — use `@punctul/primitives` hooks (`useControllableState`, `useDismiss`, `useRovingFocus`, `useVirtualList`, `useMeasure`, …) and `@punctul/shared` utilities via their primary subpath imports. No proxy re-exports.
4. **React 19 idioms only** — no `forwardRef`, no `MutableRefObject`, no `useContext`, no `cloneElement`, no `defaultProps`.
5. **Tokens first** — every color/spacing/radius references `var(--shin-*)` from `@punctul/tokens`. Class names use the `.shin-` namespace and full semantic words (`.shin-button`, not `.shin-btn`).
6. **Component-first in consumer apps** — in `apps/*` shells, `className` is for layout only; use ShinUI props/composition instead of typography, color, surface, or Card-padding utilities. Repeated visual recipes become components. Enforced by `bun run check:dogfood`.

## Documentation

Internal engineering docs live in [`docs/`](docs/README.md). Public component and hook docs
live in [`apps/docs`](apps/docs).

- Architecture and package boundaries: [`docs/architecture.md`](docs/architecture.md)
- Review gates and commands: [`docs/review-gates.md`](docs/review-gates.md)
- Roadmap and current status: [`docs/roadmap.md`](docs/roadmap.md)

When a change affects architecture, commands, package boundaries, or documented behavior,
update the relevant page and run `bun run check:docs`.

## Adding or changing a component

Checklist (also in AGENTS.md §3.4):

- [ ] `packages/core/src/<component>/` with `index.ts`, `types.ts`, co-located CSS, and `__tests__/`
- [ ] Register the subpath export in `packages/core/package.json`
- [ ] Add the CSS import to `packages/core/src/styles/index.css`
- [ ] Rebuild the CLI registry (`bun run --filter shinui build:registry`)
- [ ] Add colocated docs content `apps/docs/content/components/<slug>/{doc.ts,playground.tsx}`, register it in `content/nav.ts`, and run `bun run --filter @punctul/docs build:content-registry`
- [ ] Add unit + keyboard/a11y tests
- [ ] Update internal docs if architecture or commands changed, then run `bun run check:docs`

## Changesets

Every user-facing change needs a changeset:

```bash
bun run changeset
```

Commit the generated `.changeset/*.md` file with your change. Releases are automated from `main`
via `.github/workflows/release.yml`. The scoped `@punctul/*` packages publish to GitHub Packages;
the `shinui` CLI publishes to npmjs. See [GitHub Packages](docs/github-packages.md) for registry
authentication, release behavior, and troubleshooting.

Versioning rules:

- All five publishable packages (`@punctul/tokens`, `@punctul/shared`, `@punctul/primitives`, `@punctul/core`, `shinui`) are versioned in lockstep (`fixed` in `.changeset/config.json`).
- Select **only** the packages your change actually touches in the changeset frontmatter so changelog entries are not duplicated into untouched packages.
- During `0.x`: use `patch` for bug fixes, accessibility fixes, performance improvements, and internal refactors; use `minor` for new features or breaking changes (start the description with `BREAKING:` and brief migration notes). Do **not** select `major` until intentionally promoting to `1.0.0-rc.0` / `1.0.0`.
- From `1.0.0` onward, standard SemVer applies (`patch` fixes, `minor` backwards-compatible features, `major` breaking changes).

## Pull requests

- Keep the working tree free of build artifacts (`dist/`, `.next/`, `*.tsbuildinfo`, `node_modules/`).
- CI must be green: lint, workflow validation, typecheck, tests, build, docs build, and `check:docs`.
- Describe the **why**, not just the what. For API changes, document migration notes in the changeset.

## License

By contributing you agree your contributions are licensed under the MIT License.

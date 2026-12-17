# GitHub Copilot Instructions — ShinUI

ShinUI is an ultra-lightweight React 19 UI library for data-dense applications: RSC-first,
Bun-only, TypeScript 7, web-platform-first, with headless primitives and zero-dependency
SVG/Canvas charts.

The canonical rules are [`AGENTS.md`](../AGENTS.md), [`.agents/rules/`](../.agents/rules/),
and [`docs/architecture.md`](../docs/architecture.md). This file is the condensed entrypoint;
if anything here disagrees with `AGENTS.md`, `AGENTS.md` wins. File-scoped guidance lives in
`.github/instructions/*.instructions.md` and applies automatically by glob.

## Non-negotiable rules

1. **Bun only.** Use `bun`, `bun run`, `bun test`, and `bunx`. Never `npm`, `yarn`, `pnpm`,
   `npx`, or `node`.
2. **Server by default (RSC split).** Static UI is a React Server Component. Add
   `'use client'` only in a dedicated interactive entrypoint such as
   `packages/core/src/button/interactive/`; never at the top of `Button`, `Card`, `Badge`,
   `Accordion`, table primitives, or static charts.
3. **React 19 only.** `ref` is a normal prop typed `RefObject<T>`; prefer `use(Context)`,
   `useActionState`, and `formAction` pass-through. Banned: `forwardRef`,
   `MutableRefObject`, `useContext`, `useFormState`, `defaultProps`, `propTypes`, and
   `cloneElement` prop injection.
4. **Zero `any`, zero `enum`.** Use `unknown` plus type guards, string literal unions, or
   `as const` maps under strict TypeScript.
5. **Web platform first.** Prefer `<dialog>`, the Popover API, `<details name="...">`, and
   HTML5 constraint validation. Runtime dependencies are forbidden except
   `@floating-ui/dom`; never add Radix, React Aria, Zag.js, Recharts, Chart.js,
   TanStack Table, or `tailwind-merge`.
6. **Reuse before writing.** Audit `@punctul/shared`, `@punctul/primitives`, and
   `@punctul/core` first. Do not re-implement `cn`, `KEYS`, math/date helpers,
   `useControllableState`, `useDismiss`, `useRovingFocus`, `useMeasure`, `useDebounce`,
   `useVirtualList`, `useMediaQuery`, or `useLocalStorage`.
7. **Tokens only.** Every color, space, radius, shadow, typography value, and z-index comes
   from `var(--shin-*)` in `@punctul/tokens`. No raw hex, `rgb()`, or ad-hoc pixel values.
8. **No automatic git.** Never `git commit` or `git push` unless the user explicitly asks.
   Leave changes in the working tree and report the results.

## Canonical imports

| Need | Import from |
| :--- | :--- |
| `cn` class merging | `@punctul/shared/style` |
| `KEYS` keyboard constants | `@punctul/shared/constants` |
| Math, scales, chart paths | `@punctul/shared/math` |
| Calendar and date utilities | `@punctul/shared/date` |
| DOM utilities and `isBrowser` | `@punctul/shared/dom` |
| Controlled/uncontrolled state | `@punctul/primitives/state` |
| `useDismiss`, `useRovingFocus` | `@punctul/primitives/a11y` |
| `useMeasure`, `useDebounce`, `useVirtualList` | `@punctul/primitives/performance` |
| `useMediaQuery`, `useLocalStorage` | `@punctul/primitives/sensors` |

Import the primary domain subpath directly. Never create or import proxy files
(`../utils/cn`, `calendar-utils.ts`) and never import the root barrels inside packages.

## Commands

| Task | Command |
| :--- | :--- |
| Type check | `bun run typecheck` |
| Unit tests | `bun test` or `bun test packages/core/src/<component>` |
| Lint | `bun run lint` (`bun run lint:fix` applies fixes) |
| Build | `bun run build` |
| Agent-rule drift | `bun run check:rules` |
| Dogfooding and component-first CSS | `bun run check:dogfood` |
| Docs parity | `bun run check:docs` |
| Tokens, widths, spacing, motion, color | `bun run check:tokens`, `check:widths`, `check:spacing`, `check:motion`, `check:color`, `check:contrast` |
| Per-component CSS deps | `bun run check:css-deps` |
| Exports, packages, deps, interop | `bun run check:exports`, `check:packages`, `check:deps`, `check:node-interop` |
| E2E (docs app) | `bun run test:e2e:smoke` (also `:a11y`, `:interactions`, `:perf`) |

## Public component change checklist

When adding a component or changing a public API, default, or visual state:

1. Register the subpath export in `packages/core/package.json`.
2. Add `@import "../<component>/<component>.css";` to `packages/core/src/styles/index.css`.
3. Rebuild the CLI registry: `bun run --filter shinui build:registry`.
4. Update `apps/docs/content/components/<slug>/playground.tsx` and `doc.ts`, then run
   `bun run --cwd apps/docs build:content-registry`.
5. Regenerate the agent skill with `bun run build:skill`, then run `bun run check:docs` (which
   includes `check:skill`).

## Definition of done

- `bun run lint`, `bun run typecheck`, `bun test`, `bun run build`, and `bun run check:rules`
  pass.
- Docs and examples are updated when behavior, architecture, commands, or package boundaries
  change.
- Accessibility is verified: correct roles and labels, `aria-*` state, and full keyboard
  support (`Tab`, `Escape`, `Enter`, `Space`, arrow keys).
- The smallest relevant E2E scope is run for docs-app changes.
- Changes are reported, not committed.

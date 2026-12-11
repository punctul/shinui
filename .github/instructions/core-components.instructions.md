---
applyTo: "packages/core/src/**"
---

# ShinUI Core Component Rules

Canonical sources: [`AGENTS.md`](../../AGENTS.md),
[Rule 01](../../.agents/rules/01_rsc_and_react19.md),
[Rule 04](../../.agents/rules/04_styling_and_a11y.md), and
[`docs/css-naming.md`](../../docs/css-naming.md).

## Server / client split

- Default to a React Server Component. Do not add `'use client'` to a static component.
- Put interactivity in a dedicated entrypoint: `packages/core/src/<component>/interactive/`
  or an explicitly named `*Interactive` component exported from that subpath.
- Client code may read `window`/`document` only inside effects or event handlers, never
  during initial render. Client-only sensors use `useSyncExternalStore`.
- Pass `ref` as a normal prop and type it as `RefObject<HTMLElement | null>`. Never use
  `forwardRef`.
- Keep static props server-safe: extend `ComponentProps<"element">`, forward native props,
  support `formAction`/`action`, and avoid render props that require a client closure.

## Component shape

- Source lives in `packages/core/src/<component>/<Component>.tsx` and is exported from that
  folder's `index.ts`.
- Props use string literal unions, never enums, and defaults belong in destructuring.
- Compose classes with `cn("shin-<component>", className)`; `className` is layout-only.
  Never let `className` restate or override typography, color, surface, radius, shadow, or
  component padding.
- Express variants, density, orientation, and state via `data-*` attributes and
  `[data-state]`/ARIA. Never build state class names dynamically.
- Style with `var(--shin-*)` tokens in the co-located `<component>.css`; no `!important`.
- Use `useControllableState` for controlled/uncontrolled props instead of sync effects.
- Use immutable array methods (`toSorted`, `toReversed`, `toSpliced`, `with`).
- Do not use `cloneElement` to inject props; compose with slots, context, or render props.

## Native platform patterns

- Modal: native `<dialog>` with `showModal()`/`close()` synchronization and the `cancel`
  event.
- Popover and dropdown: `useDismiss` plus `@floating-ui/dom` (`computePosition` +
  `autoUpdate`).
- Accordion: `<details name="...">` with CSS grid `0fr → 1fr`.
- Switch: native `<input type="checkbox" role="switch">`.
- Data table: semantic `<table>` plus `useDataTable`; sorting must be stable and must not
  mutate the source array.
- Charts: pure SVG or Canvas; the combined gzip size of chart primitives stays under 4 KB.

## Tests and public API changes

- Co-locate tests in `__tests__/<Component>.test.tsx` using `bun:test` and
  `@testing-library/react`; assert roles, accessible names, and attributes instead of
  implementation details.
- Run `bun test packages/core/src/<component>` before reporting.
- Follow the five-step checklist in `AGENTS.md` §3.4: package export, CSS manifest, CLI
  registry rebuild, docs playground plus `doc.ts`, then regenerate the agent skill with
  `bun run build:skill` and run `bun run check:docs`.

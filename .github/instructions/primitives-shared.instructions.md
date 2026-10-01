---
applyTo: "packages/primitives/src/**,packages/shared/src/**"
---

# ShinUI Primitives and Shared Utilities

Canonical sources: [`AGENTS.md`](../../AGENTS.md),
[Rule 02](../../.agents/rules/02_bun_and_typescript7.md),
[Rule 03](../../.agents/rules/03_performance_data_ui.md), and
[Rule 07](../../.agents/rules/07_reuse_existing_primitives.md).

## `@punctul/shared` — pure and stateless

- Only pure functions, constants, math/date helpers, and DOM utilities. No React, no hooks,
  no state, no `'use client'`.
- Organize by domain: `style` (`cn`), `constants` (`KEYS`), `math`, `date`, and `dom`.
- Keep functions deterministic and SSR-safe; guard browser APIs with `isBrowser`.
- Add unit tests beside the module in `packages/shared/src/<domain>/__tests__/`.

## `@punctul/primitives` — headless hooks

- One hook per file in kebab-case, with a JSDoc example on the public export.
- Hooks must be SSR-safe: no browser access during render, `useSyncExternalStore` for
  external stores, and every listener/observer cleaned up in an effect cleanup.
- Reuse the existing primitive instead of adding a variant:
  `useControllableState` (`state`); `useDismiss`, `useRovingFocus`, `useHotkey`, and
  `useClipboard` (`a11y`); `useMeasure`, `useDebounce`, `useVirtualList`,
  `useIntersectionObserver`, and `useHover` (`performance`); `useMediaQuery`,
  `useLocalStorage`, `useScroll`, `useScrollSpy`, and `useReducedMotion` (`sensors`);
  `useFloating` and `useFloatingOverlay` (`overlay`); `useForm` (`form`); and the `motion`
  hooks.
- Accept `RefObject<HTMLElement | null>` and merge refs with `mergeRefs` from
  `@punctul/shared/dom`.
- Do not add runtime dependencies. `@floating-ui/dom` is allowed only in `overlay`.
- Keep returned event handlers stable with refs and stable callbacks.
- Export through the domain `index.ts`; never import a root barrel inside the package.
- Co-locate tests in `__tests__/` and cover keyboard, SSR, and cleanup behavior.

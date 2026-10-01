---
applyTo: "**/__tests__/**,**/*.test.ts,**/*.test.tsx,apps/docs/e2e/**"
---

# ShinUI Test Conventions

- Unit and component tests use `bun:test` (`describe`, `test`, `expect`, `mock`) and
  `@testing-library/react` with the happy-dom setup preloaded from `test-setup.ts`.
- Co-locate component and hook tests in `__tests__/` next to the source.
- Query by role and accessible name; assert rendered output, ARIA state, and user-visible
  behavior. Do not assert private implementation details or restate constants.
- Cover the behavior introduced by the change, including keyboard interaction, controlled
  and uncontrolled modes, SSR safety, and cleanup where relevant.
- Add a focused regression test when fixing a bug; the test must fail without the fix.
- Run the narrowest scope with `bun test <path>` and run `bun test` before reporting.
  Coverage is enforced by `bun run test:coverage` against
  [`scripts/coverage-baseline.json`](../../scripts/coverage-baseline.json); never lower the
  baseline.
- Docs-app E2E uses Playwright under `apps/docs/e2e/`. Follow the existing spec split
  (`smoke`, `a11y`, `interactions`, `perf`, `visual`) and run with `-g` for a single route
  or component. See [`apps/docs/AGENTS.md`](../../apps/docs/AGENTS.md) §6.

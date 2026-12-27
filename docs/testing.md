# Testing

> **Type:** Guide · **Status:** Active
> **Owner:** @shinui/maintainers · **Last reviewed:** 2026-12-27
> **Applies to:** v0.1.x
> **Canonical for:** local and CI test commands, Bun version pinning, test timeouts, and hang diagnosis
> **Related:** [Review Gates](./review-gates.md) · [Architecture](./architecture.md) · [Contributing](../CONTRIBUTING.md)

This document defines how ShinUI runs unit tests locally, in CI, and before release. The same
commands and timeouts are used everywhere so a failure is reproducible.

---

## 1. Toolchain Pin

Bun is pinned to **1.4.5** in three places:

- `.bun-version` — used by `oven-sh/setup-bun` in every workflow.
- `package.json` → `packageManager` and `engines.bun`.
- `bun.lock`.

Do not pin CI to an older Bun. Bun 1.4.2 has a `Bun.spawnSync` bug that can spin at 100% CPU
after a garbage collection and never return. Bun 1.4.3 fixed it; 1.4.5 is the current stable
baseline.

---

## 2. Commands

| Command | Scope | Use |
| :--- | :--- | :--- |
| `bun test` | Full suite, default isolation | Quick local run |
| `bun run test:unit` | Full suite, line-by-line output | Standard local run |
| `bun run test:unit:shared` | `packages/shared` | Package-scoped |
| `bun run test:unit:tokens` | `packages/tokens` | Package-scoped |
| `bun run test:unit:primitives` | `packages/primitives` | Package-scoped |
| `bun run test:unit:cli` | `packages/cli` | Package-scoped |
| `bun run test:unit:core` | `packages/core` | Package-scoped |
| `bun run test:coverage:ci` | Full suite + coverage gate | CI coverage job |

The unit scripts use Bun's default line-by-line reporter (`--reporter=dots` is avoided because
it emits `.` without newlines or file headers, hiding where a run stalled in line-buffered CI
logs). `test-setup.ts` also defines compact `Bun.inspect.custom` formatters for HappyDOM
`Node`, `Event`, and `Window` prototypes so failing `waitFor` polls do not serialize internal
DOM/React graphs. `--isolate` is intentionally not used: Bun has a
known lifecycle hang where `bun test --isolate` can fail to exit after all tests pass. Each
package already runs in its own process, and tests clean up their own observers and timers.

Do **not** use `bun test --parallel`. Bun's parallel test coordinator has known deadlocks on
CI runners.

---

## 3. CI and Release Layout

Both workflows run tests in package-sized steps, in this order:

```
shared → tokens → primitives → cli → core
```

Core runs last because it is the largest suite. Each step has its own timeout, so a hang
identifies the package instead of hiding the whole run.

- **CI `validate`**: lint, rules, typecheck, build, upload `dist`, and the export/package/interop
  and docs checks. It does not rerun the unit suite.
- **CI `coverage`**: separate job; downloads `dist` and runs the full suite once with
  `test:coverage:ci` (tests + coverage gate).
- **CI `e2e`**: Playwright smoke, interactions, accessibility and performance specs on pull
  requests; full suite on `main`.
- **Release `verify`**: lint, typecheck, build, the five package test steps, export and
  package checks. The release job itself does not rerun tests.

Every package test step runs under a process watchdog with a `SIGKILL` fallback (`-k 15`):

```bash
timeout -k 15 480 bun run test:unit:core
```

A hung process exits with code 124 instead of waiting for the job timeout.

---

## 4. Expected Durations

Measured locally on Apple Silicon:

| Scope | Time |
| :--- | ---: |
| Full suite (968 tests) | ~8–9 seconds |
| `packages/core` | ~5 seconds |
| `packages/primitives` | ~2–3 seconds |
| `packages/cli` | ~1 second |
| `packages/shared` + `tokens` | ~1 second |

On a 2-core GitHub runner, expect roughly **20–60 seconds**. Ten minutes is already abnormal;
a step that reaches its 10-minute timeout is hanging, not merely slow.

---

## 5. Test Rules

1. **No `Bun.spawnSync` in tests.** It blocks the event loop, so a hung child cannot be
   interrupted by the test timeout. Use `Bun.spawn` with a kill timer and await `exited`.
2. **Every child process has a timeout.** TypeScript checks, CLIs, and fixture commands must be
   killed after a fixed deadline.
3. **No unbounded manual promises.** A promise that never settles can hang Bun's idle event
   loop even past the test timeout. Use `waitFor` on the DOM/state, or race with a short
   timeout.
4. **No fixed sleeps for positive conditions.** Wait for the visible state with `waitFor`.
   Fixed sleeps are acceptable only when asserting that something must *not* happen.
5. **Clean up global mocks.** Timers created by `setTimeout` in ResizeObserver/IntersectionObserver
   mocks must be cleared in `unobserve`/`disconnect`.
6. **No network access in unit tests.** Mock it or use a local fixture.
7. **Do not rely on global state from another test file.**
8. **One job, one purpose.** Unit tests, coverage, and Playwright are separate jobs.

---

## 6. Diagnosing a Hang

1. Identify the package step that timed out in CI.
2. Run it locally with the same command:
   ```bash
   bun run test:unit:core
   ```
3. If it passes, run it under the pinned Bun version:
   ```bash
   bunx bun@1.4.5 run test:unit:core
   ```
4. Bisect the package by test directory or file. The package step names make this cheap.
5. Check for blocking calls:
   ```bash
   rg 'Bun\.spawnSync|execSync|spawnSync|while \(true\)|setInterval' packages apps
   ```
6. If the hang only happens on CI, suspect the Bun test runner or the runner image before
   rewriting tests. Pin is the first thing to verify.

---

## 7. Coverage

`test:coverage:ci` runs the full suite and writes `coverage/lcov.info`. The gate
counts only source files under `packages/*/src` (excluding tests and `dist`); source files with
no lcov record are included with zero hits, while docs content and scripts are excluded from
the denominator. The gate is ratcheted by `scripts/check-coverage.ts`.

Bun 1.4.4+ fixed several coverage-counting bugs, so percentages can move after a Bun upgrade.
Run the gate, inspect the diff, and only update `scripts/coverage-baseline.json` with
`bun run ratchet:coverage` when the new number is correct, not merely lower.

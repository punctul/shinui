## 📋 Description
<!-- Briefly summarize the goal of this PR, new primitives, or fixed issues -->

## 🎯 Type of Change
- [ ] 🚀 New Primitive / Component
- [ ] ⚡ Performance Optimization
- [ ] 🐛 Bugfix
- [ ] 📚 Documentation / Examples
- [ ] 🛠️ Tooling & Infrastructure

---

## 🛡️ Self-Review Checklist

### 1. Dependencies & Bundle Discipline
- [ ] **No new runtime dependencies** (only the approved `@floating-ui/dom`; internal packages and `clsx`/`tailwind-merge` as documented).
- [ ] Static Server Components add **0 KB client JavaScript**.
- [ ] Any meaningful subpath growth is justified; no numeric budget gate exists in v0.1.x (see `docs/review-gates.md`).
- [ ] Subpath exports support 100% tree-shaking and include `types`, `import`, and `require`.

### 2. RSC & React 19 Boundaries
- [ ] Static components do NOT include `'use client'`.
- [ ] Client interactivity is isolated in a dedicated entrypoint (for example `@punctul/core/button/interactive`), not bolted onto the server parent.
- [ ] Form controls support `formAction` and pending state.
- [ ] Zero hydration mismatch: no direct `window`/`localStorage`/`matchMedia` reads during initial render.
- [ ] No `forwardRef`, `MutableRefObject`, `useContext`, `useFormState`, `defaultProps`, or `propTypes`.

### 3. Internal Reuse First
- [ ] Reused `@punctul/primitives` hooks (`useControllableState`, `useDismiss`, `useRovingFocus`, `useVirtualList`, `useMeasure`, …) instead of reimplementing behavior.
- [ ] Reused `@punctul/shared` utilities (`mergeRefs`, `KEYS`, chart math, date helpers) via their primary subpaths.
- [ ] No proxy re-exports, hardcoded colors, or ad-hoc spacing values.

### 4. Code Quality & Patterns
- [ ] No boolean-prop proliferation, effect abuse, leaked listeners/timers, or unstable identities.
- [ ] Data arrays are immutable (`.toSorted()`, `.toReversed()`, `.toSpliced()`, `.with()`); no in-place `.sort()`.
- [ ] New behavior has focused tests, including keyboard/a11y edge cases where relevant.

### 5. Performance & Math
- [ ] No layout thrashing or `getBoundingClientRect()` in render bodies/hot scroll paths.
- [ ] Large lists/tables use `useVirtualList`; no unvirtualized `.map()` over large datasets.
- [ ] Dense chart data uses downsampling/point caps; no O(N²) hot paths.

### 6. Web Platform & A11y
- [ ] Maximizes native Web APIs: `<dialog>`, Popover API (`popover="auto"`), `<details name="...">`.
- [ ] Full keyboard navigation (`Tab`, `Escape`, `Arrow keys`, `Home`/`End`).
- [ ] Standard ARIA attributes and WCAG 2.1 AA contrast compliance.
- [ ] Supports 3 density levels (`compact`, `default`, `ultra`).

### 7. TypeScript 7 & Bun Tests
- [ ] TypeScript strict mode: **0 errors, zero `any`**.
- [ ] `bun run typecheck` passes.
- [ ] `bun test` passes 100%.
- [ ] `bun run lint` and `bun run build` pass.
- [ ] Uses `bun.lock` exclusively (no npm/yarn/pnpm lockfiles committed).

---

## 📚 Documentation Impact
- [ ] No internal docs update needed.
- [ ] Updated the relevant page under `docs/` (architecture / guide / roadmap / report).
- [ ] Ran `bun run check:docs` (includes generated Agent Skill references).
- [ ] Updated `apps/docs` public documentation or playgrounds (if the public API changed).
- [ ] Ran `bun run build:skill` after a public `doc.ts` change.

---

## 📸 Visual Proof (Optional)
<!-- Attach screenshots, demo video, or bundle/FPS comparison logs -->

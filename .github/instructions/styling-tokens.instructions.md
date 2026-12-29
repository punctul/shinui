---
applyTo: "packages/tokens/**,packages/core/src/**/*.css,apps/docs/**/*.css"
---

# ShinUI Styling and Tokens

Canonical sources: [`docs/tokens.md`](../../docs/tokens.md),
[`docs/css-naming.md`](../../docs/css-naming.md), and
[Rule 04](../../.agents/rules/04_styling_and_a11y.md).

## Tokens

- `@punctul/tokens` is the single source of truth: OKLCH colors, density scales, dark mode,
  and the Tailwind v4 bridge. Add or change tokens there, never inline in components.
- Use `var(--shin-*)` for color, spacing, radius, shadow, typography, motion, and z-index.
  No raw hex or `rgb()` values and no ad-hoc pixel literals in app code.
- Typography uses `--shin-text-*`, `--shin-leading-*`, `--shin-tracking-*`, and
  `--shin-weight-*`. Tailwind utilities are namespaced `text-shin-*`, `leading-shin-*`, and
  `tracking-shin-*`.
- Use semantic container widths (`max-w-page`, `max-w-content`, `max-w-copy`,
  `max-w-lead`, `max-w-label`). Never `max-w-xs/sm/md/lg/xl/2xl/3xl` or arbitrary widths.

## CSS structure

- Structural classes only: `.shin-<component>` and `.shin-<component>-<slot>`. No `-root`
  suffix, no abbreviations (`.shin-button`, not `.shin-btn`), and `-description` rather
  than `-desc`.
- Variants, density, orientation, and state use attributes: `[data-variant]`,
  `[data-density="compact|default|ultra"]`, `[data-orientation]`, `[data-state]`, plus
  native and ARIA states (`:disabled`, `[aria-selected="true"]`).
- Never build state class names dynamically. Never use `!important`.
- Component CSS lives beside the component. `bun run gen` registers it in
  `packages/core/src/styles/index.css`; do not edit that file by hand.
- Respect layer order: tokens → base → component.

## Accessibility

- Keep focus styles visible with `:focus-visible`, preserve DOM order, and give every
  interactive element an accessible name.
- Floating surfaces close on outside click and `Escape`, restore focus on close, and expose
  the correct `aria-expanded`, `aria-controls`, and `role` state.
- Do not remove native semantics: use a real `<button>`, not a clickable `<div>`.

## Validation

Run `bun run check:spacing`, `bun run check:motion`, `bun run check:color`, `bun run check:contrast`, `bun run check:tokens`,
`bun run check:widths`, and `bun run check:css-deps` after changing CSS or tokens.

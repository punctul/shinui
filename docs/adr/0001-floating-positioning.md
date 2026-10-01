# ADR 0001 — Anchored floating surfaces over the native Popover API

> **Type:** ADR · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-10-25
> **Applies to:** v0.1.x
> **Canonical for:** floating overlay positioning strategy (popover, menu, select, tooltip)
> **Related:** [Architecture](../architecture.md) · [Component & Hook Guidelines](../component-hooks.md)

## Context

ShinUI targets evergreen browsers (Popover API Baseline 2024) and is platform-first, so the
native `popover` attribute is a natural candidate for every floating surface. In practice the
library's overlays (Popover, DropdownMenu, Menubar, ContextMenu, Select, Combobox, DatePicker,
Tooltip) share requirements the native API does not cover by itself:

- **Viewport collision handling** — the surface must flip/shift against the viewport and its
  reference, including virtual elements (pointer-anchored ContextMenu) and `fixed` strategies.
- **Nesting and light dismiss** — Escape must close exactly one layer (the innermost), an
  outside press in a child surface must not dismiss the parent, and portals break DOM
  containment checks.
- **Exit animation and mounting** — `usePresence` keeps the node mounted while its CSS exit
  runs, and `return null` on close keeps DOM overhead at zero. The Popover API's implicit
  show/hide lifecycle does not expose an equivalent "wait for exit" hook point.
- **CSS anchor positioning** is still not available at Baseline in the supported matrix, so
  native popovers would still need `@floating-ui/dom` coordinates.

## Decision

All anchored floating surfaces are implemented as **`@floating-ui/dom` + `useDismiss` +
`usePresence`** composed by `useFloatingOverlay` (`@punctul/primitives/overlay`). We do not use
the native `popover` attribute for these surfaces.

- `computePosition` with `offset`/`flip`/`shift` middleware provides collision handling.
- `autoUpdate` keeps the surface anchored on scroll/resize/layout shift on the compositor.
- `useDismiss` owns the light-dismiss contract (outside press, Escape, focus-out, overlay
  stack ordering); `usePresence` owns exit-animation timing and unmounting.
- Modality (Modal with dialog/drawer skins, AlertDialog, CommandDialog) is **not** part of this decision: it
  uses native `<dialog>` + `showModal()` for Top Layer and built-in focus containment.

## Consequences

- One positioning/behavior engine for all light-dismiss surfaces; no per-component
  reimplementation of outside-click or escaping.
- `@floating-ui/dom` stays the only external runtime dependency in the overlay path.
- We forgo the Popover API's Top Layer promotion for light-dismiss surfaces (menus can be
  clipped only where an explicit portal target is provided; `Portal` is the default).
- If anchor positioning and a `beforetoggle`-style exit hook reach Baseline coverage for the
  supported matrix, this ADR should be revisited with a superseding ADR — not edited in place.

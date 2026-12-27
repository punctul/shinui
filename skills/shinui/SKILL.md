---
name: shinui
description: Build and review React 19 UIs with ShinUI (@punctul/core, @punctul/primitives, @punctul/tokens). Use when adding or changing UI in a ShinUI project, choosing components for forms, overlays, tables, charts, or virtualized lists, fixing RSC/client-boundary or styling issues, or when the user mentions ShinUI, @punctul/core, shinui.json, or `shinui add`.
license: MIT
compatibility: Requires React 19+; source ejection also requires the shinui CLI.
metadata:
  author: punctul
  version: "1.0.0"
---

# ShinUI

ShinUI is a server-first React 19 UI system: RSC-safe components, Web Platform primitives,
headless hooks, token-driven styling, and zero-dependency data UI (virtualized lists, tables,
charts).

This skill is for applications that **consume** ShinUI. If you are working inside the ShinUI
monorepo, follow the repository's `AGENTS.md` instead.

## Use this skill when

- Adding or changing UI that imports `@punctul/core`, `@punctul/primitives`, or `@punctul/tokens`.
- Choosing between ShinUI components for a button, modal, menu, form, table, list, or chart.
- Fixing styling that fights the component (`className` overrides, raw colors, wrong density).
- Splitting a React Server Component page from its client-side islands.
- The user mentions `shinui.json`, `shinui add`, or ShinUI's docs.

## First: detect the install mode

Do this before writing imports.

1. **`shinui.json` exists** — the project uses **source ejection**.
   - Read `shinui.json`; components live under `aliases.components`, hooks under `aliases.hooks`,
     utilities at `aliases.utils`.
   - Add new items with `bunx shinui add <name>` (or `npx shinui add <name>`).
   - Import from the configured aliases, **not** from `@punctul/*`.
   - The local source is the source of truth. If it was edited, read it before relying on an
     upstream prop table.
2. **`package.json` depends on `@punctul/core`** — the project uses **package subpaths**.
   - Import from `@punctul/core/<component>` and `@punctul/primitives/<domain>`.
   - Do not add duplicate component packages or a second design system.
3. **Neither exists** — ask the user which model they want.
   - Package line: `bun add @punctul/core @punctul/tokens` (the scoped packages are on GitHub
     Packages and may require registry authentication).
   - Source ejection: `bunx shinui init`, then `bunx shinui add <component>`.
   - Do not install a package registry that is not configured without checking first.

## Non-negotiable rules

1. **Subpath imports only.** Use `@punctul/core/button`, not the root barrel. Use
   `@punctul/primitives/performance`, not a barrel.
2. **Server by default.** Do not add `"use client"` to a page or component just because it renders
   a client component. Add the directive only to the smallest island that needs state, effects,
   refs, or browser APIs.
3. **Use the client entrypoint that matches the job.**
   - `ButtonInteractive` for ripple/loading/haptic; `Button` otherwise.
   - `@punctul/core/table` for static tables; `@punctul/core/table/data` for DataTable.
   - `@punctul/core/chart` for static primitives; `@punctul/core/chart/interactive` for tooltips,
     crosshairs, and brush zoom. Client chart families are `LineChart`, `AreaChart`, `BarChart`,
     `ScatterChart`, and `CandlestickChart`; the other chart families and `Sparkline` are RSC-safe.
4. **Component before markup.** Never hand-roll a `<button>`, `<dialog>`, content `<ul>`/`<ol>`,
   scroll container, menu, tooltip, or toast when ShinUI ships one.
5. **Style with props and tokens.**
   - `className` is for layout only: flex/grid/gap/alignment/size/margin/position.
   - Do not use `className` to override typography, color, surface, radius, shadow, or component
     padding. Use `variant`, `color`, `density`, `tone`, or composition.
   - Use `var(--shin-*)` tokens in app CSS. Never hard-code hex colors or ad-hoc pixel scales.
6. **Do not add UI dependencies.** No Radix, React Aria, Zag.js, Recharts, Chart.js, or TanStack
   Table. ShinUI already owns these primitives.
7. **Native platform first.** Prefer native `<dialog>`, the Popover API, `<details>`, and HTML5
   constraint validation through ShinUI's wrappers.
8. **Accessibility is part of the API.** Keep labels, `aria-*`, keyboard navigation, focus
   management, and reduced-motion behavior intact.
9. **Read the API before writing.** Never invent props. Open the matching reference first.

## Quick selection

| Need | Use | Do not use |
| :--- | :--- | :--- |
| Action or button-looking link | `Button` (`href` for links, `iconOnly` for icons) | raw `<button>` / re-styled `<a>` |
| Loading or ripple button | `ButtonInteractive` | homemade spinner wrapper |
| Modal, dialog, drawer | `Modal` + `ModalContent` | raw `<dialog>` |
| Destructive confirmation | `AlertDialog` | `Modal` with a red button |
| Contextual actions | `DropdownMenu`, `ContextMenu`, `Menubar` | custom popover lists |
| Small hint | `Tooltip`; rich preview → `HoverCard` | `title` attribute |
| Static semantic table | `Table` | raw table markup |
| Sort, filter, select, export, or virtualize rows | `DataTable` (`@punctul/core/table/data`) | TanStack Table |
| 1,000+ rows or feeds | `VirtualList` / `InfiniteList` | rendering every row |
| Card/gallery grid | `VirtualGrid` | CSS grid over the full dataset |
| Hierarchical data | `TreeView` | nested `<ul>` |
| Accordion / disclosure | `Accordion` | manual `<details>` state |
| Form and validation | `Form`, `FormField`, `FormControl`, `FormMessage` | manual state synchronization |
| Select | `NativeSelect` for simple; `Select` for custom; `Combobox` for search; `TreeView` for hierarchy | raw `<select>` with custom popup |
| Date/time | `DatePicker`, `DateTimePicker`; `Input type="time"` for time-only fields | handmade calendar |
| Upload | `Dropzone` | raw file input |
| Chart | `LineChart`, `BarChart`, `AreaChart`, … | Recharts / Chart.js |
| Notifications | `Toast` + one `Toaster` | `alert()` |
| Empty / loading state | `EmptyState`, `Skeleton` | custom placeholders |
| Typography | `Heading`, `Text`, `InlineCode` | ad-hoc font utilities |
| Scrollable region | `ScrollArea` | `overflow-y-auto` |

For the full decision guide, read [references/choose-component.md](references/choose-component.md).

## Workflow

1. Identify the UI need and pick the component from the quick table or
   [references/choose-component.md](references/choose-component.md).
2. If the project ejects source, confirm the install mode in
   [references/install-modes.md](references/install-modes.md).
3. Open the matching API reference from [references/api/components.md](references/api/components.md)
   or [references/api/hooks.md](references/api/hooks.md). Read only that file.
4. Decide the server/client boundary using [references/rsc-client.md](references/rsc-client.md).
5. Compose the component; use [references/styling.md](references/styling.md) for tokens, density,
   and `className` limits.
6. For a full pattern, copy from [references/recipes.md](references/recipes.md) and adapt the data.
7. Verify before finishing:
   - Correct install mode and import path.
   - No invented props or values.
   - No unnecessary `"use client"`.
   - No raw HTML replacement for an existing component.
   - No new UI dependency.
   - Labels, keyboard behavior, and focus states are intact.

## Reference map

- [Choose a component](references/choose-component.md)
- [Install modes](references/install-modes.md)
- [RSC and client boundaries](references/rsc-client.md)
- [Styling and tokens](references/styling.md)
- [Recipes](references/recipes.md)
- [Component API index](references/api/components.md)
- [Hook API index](references/api/hooks.md)

## Done checklist

- [ ] Imported from the correct package subpath or ejected alias.
- [ ] Used the smallest client boundary that works.
- [ ] Used a ShinUI component instead of raw HTML for a covered need.
- [ ] Used props/tokens instead of skin overrides.
- [ ] Read the component reference for every non-trivial prop.
- [ ] Added no third-party UI, table, or chart dependency.
- [ ] Preserved accessible names, keyboard behavior, and focus handling.
- [ ] Ran the project's typecheck and relevant tests when available.

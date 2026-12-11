# ShinUI

Ultra-lightweight, modern React 19 UI library — **RSC-split by default, Web Platform-first, and built for performance data UI**.

- **Server by default (0 KB client JS):** Static components render as React Server Components. Interactivity lives in opt-in client sub-components.
- **Web Platform first:** Native `<dialog>`, Popover API, `<details name="...">`, and HTML5 constraint validation before any JavaScript.
- **RSC entry split:** static `@punctul/core/table` and `@punctul/core/chart` entries stay server-safe; interactive layers live at `@punctul/core/table/data` and `@punctul/core/chart/interactive`. `NativeSelect` is available at `@punctul/core/select/native`.
- **Complete overlay family:** Modal (dialog and drawer skins), AlertDialog, Popover, Tooltip, DropdownMenu, ContextMenu, Menubar, ScrollArea, Command palette, Toast.
- **Performance data UI:** Virtualized list (100,000+ items), VirtualGrid, TreeView, DataTable with sorting/filtering/column resizing/column visibility/expandable rows/CSV export/virtual rows, and 13 zero-dependency SVG/Canvas micro-chart types with reference lines, synced crosshairs, brush zoom, and interactive legends.
- **Minimal dependencies:** No Radix, React Aria, Zag.js, Recharts, Chart.js, or TanStack Table. Core ships with `@floating-ui/dom` plus `clsx` only.
- **Pure Bun stack:** Bun workspaces, `bun build`, `bun test`; TypeScript 7 with strict mode and zero `any`.

## Packages

| Package                                      | Description                                                                                                                                                   |
| :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`@punctul/core`](packages/core)             | Components: overlays, forms, data table, virtual list, charts — all with subpath exports (`@punctul/core/button`, `@punctul/core/table`, …).                  |
| [`@punctul/primitives`](packages/primitives) | 42 headless hooks: state, a11y, performance, sensors, form, overlay, and motion (`@punctul/primitives/a11y`, …); overlay positioning uses `@floating-ui/dom`. |
| [`@punctul/shared`](packages/shared)         | Pure utilities and math: class merging, DOM helpers, chart algorithms, date/calendar helpers.                                                                 |
| [`@punctul/tokens`](packages/tokens)         | OKLCH design tokens, density scales, dark mode, and a Tailwind v4 theme bridge.                                                                               |
| [`shinui`](packages/cli)                     | CLI to eject component and hook source into your project (`bunx shinui add button`).                                                                          |

## Quick start

The scoped packages are published to GitHub Packages, which requires a GitHub token even for
public packages. Configure the `@punctul` registry first — see
[GitHub Packages](docs/github-packages.md#6-consuming-the-packages).

```bash
bun add @punctul/core @punctul/tokens
```

```tsx
import "@punctul/tokens/css";
import "@punctul/core/styles.css";

import { Button } from "@punctul/core/button";

export function Example() {
  return <Button variant="solid">Ship it</Button>;
}
```

### Tailwind v4

```css
@import "tailwindcss";
@import "@punctul/tokens/tailwind";
@import "@punctul/core/styles.css";
```

### CLI (shadcn-style ejection)

```bash
bunx shinui init          # create shinui.json and wire the stylesheet imports
bunx shinui add button    # eject component source into your project
bunx shinui list          # browse all components, charts, and hooks
bunx shinui diff          # compare ejected code against upstream
```

## Documentation

- **Internal engineering docs:** [`docs/README.md`](docs/README.md) — architecture, review
  gates, roadmap, CSS/token standards, and frozen reports.
- **Public docs app** (`apps/docs`, Next.js 16): introduction and architecture guides, catalogs,
  pages for every component and hook, live playgrounds, and performance benchmarks:

```bash
bun run dev:docs
```

### Agent skill

Install the consumer-facing Agent Skill for OpenCode, Claude Code, Codex, Cursor, and other
Agent Skills clients:

```bash
npx skills add punctul/shinui --skill shinui
```

The skill teaches component selection, package-vs-ejection imports, RSC/client boundaries,
token-first styling, and per-component API lookup. Its API references are generated from the same
`doc.ts` contract as the docs app. Agents that fetch docs can use `/llms.txt` and
`/md/components/<slug>` instead. Maintenance details live in
[`docs/agent-skill.md`](docs/agent-skill.md).

## Deployment

The public docs app deploys to Vercel as a Next.js project.

- **Root Directory:** `apps/docs` (keep *Include files outside the Root Directory* enabled).
- **Build Command:** configured in `apps/docs/vercel.json` — builds the workspace packages first,
  then the docs app. Leave the dashboard override empty.
- **Install Command:** default (`bun install`, auto-detected from the root `bun.lock`).
- **Environment variables:** none.

Workspace packages export `dist/` output, which is gitignored, so Vercel must run the root
`bun run build` before `next build`.

## Development

```bash
bun install
bun run build             # packages must be built for cross-package tests to resolve
bun run test:unit       # unit test suite
bun run test:coverage     # unit tests + coverage gate
bun run typecheck         # TypeScript 7 project-wide
bun run lint              # Biome
bun run check:docs        # docs links, metadata, naming, and hook API parity
bun run check:tokens      # token / Tailwind parity
bun run check:widths      # semantic max-width containers
bun run check:dogfood     # consumer-app dogfooding + component-first styling
bun run check:packages    # npm publish readiness
bun run dev:docs          # docs site

# Targeted Playwright scope while iterating / before commit:
bun run test:e2e:smoke -- -g "/docs/getting-started"
bun run test:e2e:a11y -- -g "/docs/getting-started"
bun run test:e2e:interactions -- -g "dialog|popover"
bun run test:e2e:perf     # VirtualList / DataTable / TreeView changes only

# Full suite before merge/release or broad docs-shell/routing changes:
bun run test:e2e
```

## Quality gates

- `ci.yml` — lint → typecheck → tests → build → checks → docs build.
- Export-drift and generated-registry checks prevent accidental API and docs drift.
- `bun run check:docs` validates internal documentation links, metadata, naming, and hook API parity.
- `bun run check:tokens` verifies TS token maps and Tailwind theme mappings point at real tokens.
- `bun run check:dogfood` enforces component-first styling in consumer apps: no ad-hoc typography, color, surface, or Card-padding utilities in app shells.
- Composition rules enforce React 19 idioms: no `cloneElement`, no `forwardRef`, no legacy context APIs.

## License

MIT © ShinUI

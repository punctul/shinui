# Install modes: packages or ejected source

ShinUI supports two first-class models. Detect which one the project uses before writing imports.

## 1. Detect the mode

| Signal | Mode | What to do |
| :--- | :--- | :--- |
| `shinui.json` exists | Source ejection | Import from configured aliases; add with `shinui add`. |
| `package.json` depends on `@punctul/core` | Package subpaths | Import from `@punctul/core/<component>`. |
| Neither | Uninitialized | Ask the user; do not guess. |

If both exist, prefer the local ejected source for the components that were ejected, and package
imports for the rest. Mixing is supported; keep each component on one path.

## 2. Package mode

Install the scoped packages:

```bash
bun add @punctul/core @punctul/tokens
```

The scoped packages are published to GitHub Packages, which may require registry authentication
even for public packages. If authentication is not configured, use source ejection instead of
forcing an install.

Import styles once in the app's global stylesheet:

```css
@import "@punctul/tokens/css";
@import "@punctul/core/styles.css";
```

Per-component CSS is available when you want a smaller payload:

```css
@import "@punctul/tokens/css";
@import "@punctul/core/base.css";
@import "@punctul/core/button/style.css";
@import "@punctul/core/modal/style.css";
```

Tailwind v4 is optional:

```css
@import "tailwindcss";
@import "@punctul/tokens/tailwind.css";
@import "@punctul/core/styles.css";
```

Import components from subpaths:

```tsx
import { Button } from "@punctul/core/button";
import { Card, CardContent } from "@punctul/core/card";
import { Modal, ModalContent } from "@punctul/core/modal";
```

Do not import from the package root barrel. Do not install a second copy of `@punctul/core` inside
a workspace.

## 3. Source-ejection mode

Initialize once:

```bash
bunx shinui init
```

This creates `shinui.json`, installs the shared `cn`/token utilities, and wires the local
stylesheets. Review the generated aliases before adding components.

Add a component, chart, or hook:

```bash
bunx shinui add button
bunx shinui add modal virtual-list
bunx shinui add line-chart
bunx shinui add use-debounce
```

`shinui.json` controls where the code lands:

```json
{
  "$schema": "https://shinui.dev/schema.json",
  "style": "default",
  "tailwind": { "css": "app/globals.css" },
  "aliases": {
    "components": "@/components/shinui",
    "hooks": "@/hooks/shinui",
    "utils": "@/lib/utils"
  }
}
```

In this mode:

- The ejected files are the source of truth. Read the local component if it may have been edited.
- Import from the configured aliases, not `@punctul/*`.
- Add missing registry dependencies with `shinui add`; do not copy files by hand.
- Run `bunx shinui list` to browse registry names.
- Run `bunx shinui diff <name>` before taking an upstream update; then re-add with `--overwrite`
  only after reviewing the diff.
- Do not eject a component the team does not intend to own and review.
- Shared helpers are ejected into a `shinui/` folder beside the `utils` file. `--overwrite` never
  replaces the `utils` file. `@/*` follows `paths` in `tsconfig.json` / `jsconfig.json`.

## 4. Which mode to recommend

| Situation | Recommendation |
| :--- | :--- |
| Product app that wants upstream fixes | Package subpaths |
| Design system that will customize internals | Source ejection |
| No GitHub Packages auth configured | Source ejection |
| Only one or two components need deep changes | Eject those; import the rest |

## 5. Never do this

- Do not run `bun add @punctul/core` in a project that already ejects source unless the user asks
  for a migration.
- Do not import `@punctul/*` in an ejected component; it defeats the ownership model.
- Do not create a second copy of `cn`, token helpers, or component CSS.
- Do not commit generated build output or lockfiles other than the project's chosen lockfile.

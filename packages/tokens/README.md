# @punctul/tokens

OKLCH design tokens, density scales, dark mode, and a Tailwind v4 theme bridge — plain CSS custom properties (`--shin-*`), zero runtime.

## Install

```bash
bun add @punctul/tokens
```

### Plain CSS (or any CSS framework)

```ts
import "@punctul/tokens/css";
```

### Tailwind v4

```css
@import "tailwindcss";
@import "@punctul/tokens/tailwind";
```

The Tailwind bridge maps tokens into `@theme` so utilities like `bg-surface`, `text-foreground-muted`, and `border-border` resolve to ShinUI variables in both light and dark mode.

## What's inside

- Semantic color tokens: `--shin-bg`, `--shin-surface`, `--shin-fg`, `--shin-fg-muted`, `--shin-primary`, `--shin-accent`, `--shin-border`, chart palette `--shin-chart-1…8`
- Dark mode via `.dark` class or nested `[data-theme="light"]` / `[data-theme="dark"]` subtrees
- Density scale (`compact` / `default` / `ultra`)
- Radii, spacing, typography, elevation

## License

MIT © ShinUI

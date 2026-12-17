<!-- AUTO-GENERATED from apps/docs/content/components/icon-tile/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# IconTile

> React Server Component (RSC) · [Live documentation](/docs/components/icon-tile)

Token-driven square icon surface for feature cards, navigation, metrics, and empty states.

## Installation

Eject the source into your project:

```bash
npx shinui add icon-tile
```

Or import the published package:

```tsx
import { IconTile } from "@punctul/core/icon-tile";
```

## Props

### IconTile

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, secondary, accent, success, warning, danger, neutral, muted) or a custom CSS color. Tokens render as data-color with 0 KB inline styles. |
| size | 'sm' \| 'md' \| 'lg' \| 'xl' | 'md' | Square dimension scale (24, 32, 40, and 48px). |
| variant | 'neutral' \| 'soft' \| 'solid' \| 'outline' | 'neutral' | Surface treatment behind the icon: neutral tile, intent tint, solid intent fill, or intent outline. |
| children | ReactNode | — | Icon glyph or short symbol. Direct SVG children scale with the tile through the shared slot utilities. The tile is presentational: pass aria-hidden when decorative, or provide the accessible name on the interactive parent. |

## Source

/docs/components/icon-tile

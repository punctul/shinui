import { colorProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "icon-tile",
  title: "IconTile",
  description:
    "Token-driven square icon surface for feature cards, navigation, metrics, and empty states.",
  rsc: true,
  npmImport: 'import { IconTile } from "@punctul/core/icon-tile";',
  props: [
    colorProp({
      component: "IconTile",
      description:
        "Semantic intent token (primary, secondary, accent, success, warning, danger, neutral, muted) or a custom CSS color. Tokens render as data-color with 0 KB inline styles.",
    }),
    {
      component: "IconTile",
      name: "size",
      type: "'sm' | 'md' | 'lg' | 'xl'",
      defaultValue: "'md'",
      description: "Square dimension scale (24, 32, 40, and 48px).",
    },
    {
      component: "IconTile",
      name: "variant",
      type: "'neutral' | 'soft' | 'solid' | 'outline'",
      defaultValue: "'neutral'",
      description:
        "Surface treatment behind the icon: neutral tile, intent tint, solid intent fill, or intent outline.",
    },
    {
      component: "IconTile",
      name: "children",
      type: "ReactNode",
      description:
        "Icon glyph or short symbol. Direct SVG children scale with the tile through the shared slot utilities. The tile is presentational: pass aria-hidden when decorative, or provide the accessible name on the interactive parent.",
    },
  ],
} satisfies DocItem;

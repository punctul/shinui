import { densityProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "kbd",
  title: "Kbd",
  description: "Typographic keyboard shortcut keycap with subtle 3D border depth.",
  rsc: true,
  npmImport: 'import { Kbd } from "@punctul/core/kbd";',
  props: [
    densityProp({ component: "Kbd", description: "Font size and padding scale" }),
    {
      component: "Kbd",
      name: "color",
      type: "ShinColorProp",
      description:
        "Semantic intent token (primary, secondary, accent) or custom CSS color for keycap surface and 3D depth border",
    },
  ],
} satisfies DocItem;

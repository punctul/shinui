import { colorProp, densityProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "badge",
  title: "Badge",
  description: "Status indicator pill and numeric counter with dot status and overflow clamping.",
  rsc: true,
  npmImport: 'import { Badge } from "@punctul/core/badge";',
  props: [
    {
      component: "Badge",
      name: "variant",
      type: "'solid' | 'soft' | 'outline' | 'ghost'",
      defaultValue: "'solid'",
      description:
        "Visual surface style (solid background, soft-tint pastel, clean outline, or ghost transparent text-only)",
    },
    colorProp({
      component: "Badge",
      description:
        "Semantic intent token (primary, secondary, accent, success, warning, danger, neutral) or a custom CSS color.",
    }),
    densityProp({ component: "Badge" }),
    {
      component: "Badge",
      name: "dot",
      type: "boolean",
      defaultValue: "false",
      description: "Renders a leading status dot next to the content",
    },
    {
      component: "Badge",
      name: "count",
      type: "number",
      description:
        "Numeric counter value; renders on its own without children, or as a (n) addon when children are present",
    },
    {
      component: "Badge",
      name: "overflowCount",
      type: "number",
      defaultValue: "99",
      description: "Upper limit before displaying '+' suffix (e.g. 99+)",
    },
    {
      component: "Badge",
      name: "startSlot",
      type: "ReactNode",
      description: "Logical inline-start status icon or indicator",
    },
    {
      component: "Badge",
      name: "endSlot",
      type: "ReactNode",
      description: "Logical inline-end icon or close button",
    },
  ],
} satisfies DocItem;

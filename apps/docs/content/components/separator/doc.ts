import type { DocItem } from "../../types";

export const doc = {
  slug: "separator",
  title: "Separator",
  description:
    "Semantic divider supporting horizontal and vertical orientations and middle text slots.",
  rsc: true,
  npmImport: 'import { Separator } from "@punctul/core/separator";',
  props: [
    {
      component: "Separator",
      name: "orientation",
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: "Divider direction",
    },
    {
      component: "Separator",
      name: "decorative",
      type: "boolean",
      defaultValue: "true",
      description: "When true, hides element from assistive technology tree",
    },
    {
      component: "Separator",
      name: "label",
      type: "ReactNode",
      description: "Centered text label placed on the divider line",
    },
  ],
} satisfies DocItem;

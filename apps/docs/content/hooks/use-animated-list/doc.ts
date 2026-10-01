import type { DocItem } from "../../types";

export const doc = {
  slug: "use-animated-list",
  title: "useAnimatedList",
  description:
    "List adapter for exit animations (toasts, stacked notifications). Removed items stay rendered with open: false until exit transitions settle.",
  rsc: false,
  npmImport: 'import { useAnimatedList } from "@punctul/primitives/motion";',
  returnType: "AnimatedListEntry<T, TElement>[]",
  props: [
    {
      name: "items",
      type: "readonly T[]",
      required: true,
      description: "Source list of items to render",
    },
    {
      name: "getKey",
      type: "(item: T) => string",
      required: true,
      description: "Function returning unique key identifier for each item",
    },
  ],
  returns: [
    {
      name: "entries",
      type: "AnimatedListEntry<T, TElement>[]",
      description: "Array of rendered entries including open state and ref for exit transitions",
    },
  ],
} satisfies DocItem;

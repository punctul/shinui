import type { DocItem } from "../../types";

export const doc = {
  slug: "use-flip-transition",
  title: "useFlipTransition",
  description:
    "Plays a one-shot FLIP-lite translate for reordered list items. Read the previous offsets before changing state, then pass the moved items after render so CSS glides them from the old position to the live layout position. Becomes a no-op under prefers-reduced-motion: reduce.",
  rsc: false,
  npmImport: 'import { useFlipTransition } from "@punctul/primitives/motion";',
  props: [],
  returnType: "(items: readonly FlipTransitionItem[]) => void",
  returns: [
    {
      name: "playFlip",
      type: "(items: readonly FlipTransitionItem[]) => void",
      description:
        "Animates the supplied items; each item carries element, from (previous offset), and to (current offset) in pixels (no-op when reduced motion is preferred)",
    },
  ],
} satisfies DocItem;

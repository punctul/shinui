import type { DocItem } from "../../types";

export const doc = {
  slug: "use-measure",
  title: "useMeasure",
  description:
    "Element size measurement hook powered by ResizeObserver with SSR safety; position is refreshed on resize, not scroll.",
  rsc: false,
  npmImport: 'import { useMeasure } from "@punctul/primitives/performance";',
  props: [],
  returnType: "[(node: E | null) => void, ElementBounds]",
  returns: [
    {
      name: "[0] refCallback",
      type: "(node: E | null) => void",
      description: "Ref callback attached to measured DOM node",
    },
    {
      name: "[1] bounds",
      type: "ElementBounds",
      description:
        "Content-box { width, height } plus the viewport position captured at the last resize; re-read getBoundingClientRect after scrolling",
    },
  ],
} satisfies DocItem;

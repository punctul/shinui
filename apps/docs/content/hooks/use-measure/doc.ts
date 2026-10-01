import type { DocItem } from "../../types";

export const doc = {
  slug: "use-measure",
  title: "useMeasure",
  description:
    "Real-time element bounds measurement hook powered by ResizeObserver with SSR safety.",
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
      description: "Current dimensions: { width, height, top, left, right, bottom }",
    },
  ],
} satisfies DocItem;

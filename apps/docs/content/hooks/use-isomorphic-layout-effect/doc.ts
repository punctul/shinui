import type { DocItem } from "../../types";

export const doc = {
  slug: "use-isomorphic-layout-effect",
  title: "useIsomorphicLayoutEffect",
  description:
    "SSR-safe layout effect that uses useLayoutEffect on the client and useEffect during server rendering, avoiding React hydration warnings while keeping layout measurements synchronous in the browser.",
  rsc: false,
  npmImport: 'import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";',
  props: [
    {
      name: "effect",
      type: "EffectCallback",
      required: true,
      description: "Effect function; may return a cleanup function",
    },
    {
      name: "deps",
      type: "DependencyList | undefined",
      defaultValue: "undefined",
      description: "Re-run the effect when a dependency changes",
    },
  ],
  returnType: "void",
  returns: [],
} satisfies DocItem;

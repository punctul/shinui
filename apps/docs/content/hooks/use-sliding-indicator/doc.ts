import type { DocItem } from "../../types";

export const doc = {
  slug: "use-sliding-indicator",
  title: "useSlidingIndicator",
  description:
    "Positions one absolutely-positioned indicator over the active item of a container (sliding tabs pill, segmented radio control). Measures on mount, container resize, window resize, and when updateKey changes.",
  rsc: false,
  npmImport: 'import { useSlidingIndicator } from "@punctul/primitives/performance";',
  props: [
    {
      name: "resolveTarget",
      type: "(container: TContainer) => HTMLElement | null",
      required: true,
      description: "Resolve the element to highlight; return null to hide the indicator",
    },
    {
      name: "getIndicatorBox",
      type: "((target: HTMLElement, container: TContainer, targetBox: DOMRect) => SlidingIndicatorBox) | undefined",
      defaultValue: "undefined",
      description:
        "Map the target bounds to the indicator box; defaults to the target's exact bounds relative to the container",
    },
    {
      name: "enabled",
      type: "boolean",
      defaultValue: "true",
      description: "When false the indicator is hidden and measurements are skipped",
    },
    {
      name: "updateKey",
      type: "string | number | undefined",
      defaultValue: "undefined",
      description:
        "Primitive key that re-runs measurement when the active item changes; compared with Object.is",
    },
  ],
  returnType: "UseSlidingIndicatorResult<TContainer>",
  returns: [
    {
      name: "containerRef",
      type: "RefObject<TContainer | null>",
      description: "Attach to the measured container (merge with a forwarded ref when needed)",
    },
    {
      name: "indicatorRef",
      type: "RefObject<HTMLSpanElement | null>",
      description: "Attach to the absolutely-positioned indicator element",
    },
    {
      name: "measure",
      type: "() => void",
      description: "Force a re-measure after an imperative layout change",
    },
  ],
} satisfies DocItem;

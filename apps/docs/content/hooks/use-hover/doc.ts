import type { DocItem } from "../../types";

export const doc = {
  slug: "use-hover",
  title: "useHover",
  description:
    "Tracks hover state on an element using Pointer Events with enter and leave debounce delays to prevent flicker. Returns a React 19 callback ref so conditionally rendered nodes attach listeners when they mount.",
  rsc: false,
  npmImport: 'import { useHover } from "@punctul/primitives/performance";',
  props: [
    {
      name: "options.enterDelay",
      type: "number",
      defaultValue: "0",
      description: "Delay in ms before setting isHovered=true",
    },
    {
      name: "options.leaveDelay",
      type: "number",
      defaultValue: "0",
      description: "Delay in ms before setting isHovered=false",
    },
  ],
  returnType: "[RefCallback<T>, boolean]",
  returns: [
    {
      name: "[0] ref",
      type: "RefCallback<T>",
      description:
        "Callback ref to attach to the hover target; returns a React 19 cleanup that detaches listeners on unmount",
    },
    {
      name: "[1] isHovered",
      type: "boolean",
      description: "Whether pointer is currently hovering over target",
    },
  ],
} satisfies DocItem;

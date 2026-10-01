import type { DocItem } from "../../types";

export const doc = {
  slug: "use-intersection-observer",
  title: "useIntersectionObserver",
  description:
    "Native IntersectionObserver hook for viewport detection, infinite scroll triggers, and lazy loading with 0 KB bloatware.",
  rsc: false,
  npmImport: 'import { useIntersectionObserver } from "@punctul/primitives/performance";',
  returnType: "[(node: E | null) => void, IntersectionObserverEntry | null]",
  props: [
    {
      name: "options.root",
      type: "Element | Document | null",
      defaultValue: "null",
      description: "Viewport element for checking visibility (defaults to browser viewport)",
    },
    {
      name: "options.rootMargin",
      type: "string",
      defaultValue: "'0px'",
      description: "Margin around root element (e.g. '50px')",
    },
    {
      name: "options.threshold",
      type: "number | number[]",
      defaultValue: "0",
      description: "Ratio of target visibility needed to trigger (0 to 1)",
    },
    {
      name: "options.triggerOnce",
      type: "boolean",
      defaultValue: "false",
      description: "Disconnects observer once element enters viewport",
    },
    {
      name: "options.enabled",
      type: "boolean",
      defaultValue: "true",
      description: "Whether the observer is currently actively observing",
    },
  ],
  returns: [
    {
      name: "[0] refCallback",
      type: "(node: E | null) => void",
      description: "Ref callback attached to the target DOM element",
    },
    {
      name: "[1] entry",
      type: "IntersectionObserverEntry | null",
      description: "Latest native IntersectionObserverEntry detailing ratio and visibility",
    },
  ],
} satisfies DocItem;

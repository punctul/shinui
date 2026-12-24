import type { DocItem } from "../../types";

export const doc = {
  slug: "use-reduced-motion",
  title: "useReducedMotion",
  description:
    "Reactive prefers-reduced-motion sensor for JavaScript-driven motion. CSS motion should keep using the duration tokens, which collapse in the reduced-motion media query; use this hook for numeric tweens, FLIP, and scroll behavior. Outside React (renderer tweens, rAF loops), use the pure prefersReducedMotion() helper from @punctul/primitives/motion.",
  rsc: false,
  npmImport: 'import { useReducedMotion } from "@punctul/primitives/sensors";',
  props: [],
  returnType: "boolean",
  returns: [
    {
      name: "prefersReducedMotion",
      type: "boolean",
      description:
        "True while the user asks the operating system to minimize non-essential motion; updates live when the preference changes",
    },
  ],
} satisfies DocItem;

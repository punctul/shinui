import type { DocItem } from "../../types";

export const doc = {
  slug: "use-animated-number",
  title: "useAnimatedNumber",
  description:
    "Animates a numeric value toward its target with an ease-out tween on requestAnimationFrame, honoring prefers-reduced-motion.",
  rsc: false,
  npmImport: 'import { useAnimatedNumber } from "@punctul/primitives/motion";',
  returnType: "number",
  props: [
    {
      name: "value",
      type: "number",
      required: true,
      description: "Target numeric value to animate toward",
    },
    {
      name: "options.durationMs",
      type: "number",
      defaultValue: "300",
      description: "Interpolation duration in milliseconds",
    },
  ],
  returns: [
    {
      name: "display",
      type: "number",
      description: "Current interpolated numeric value",
    },
  ],
} satisfies DocItem;

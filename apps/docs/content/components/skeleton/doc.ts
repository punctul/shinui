import type { DocItem } from "../../types";

export const doc = {
  slug: "skeleton",
  title: "Skeleton",
  description:
    "GPU-accelerated shimmer and pulse placeholder preventing Cumulative Layout Shift (CLS).",
  rsc: true,
  npmImport: 'import { Skeleton } from "@punctul/core/skeleton";',
  props: [
    {
      component: "Skeleton",
      name: "variant",
      type: "'rectangle' | 'circle' | 'text'",
      defaultValue: "'rectangle'",
      description: "Shape geometry matching placeholder type",
    },
    {
      component: "Skeleton",
      name: "animation",
      type: "'shimmer' | 'pulse' | 'none'",
      defaultValue: "'shimmer'",
      description: "CSS animation effect for loading state",
    },
    {
      component: "Skeleton",
      name: "width",
      type: "string | number",
      description: "Custom width in CSS units or px",
    },
    {
      component: "Skeleton",
      name: "height",
      type: "string | number",
      description: "Custom height in CSS units or px",
    },
  ],
} satisfies DocItem;

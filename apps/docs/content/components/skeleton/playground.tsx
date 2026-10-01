"use client";

import { Skeleton } from "@punctul/core/skeleton";
import { definePlayground } from "@/components/playground/define-playground";

interface SkeletonPlaygroundProps {
  variant: "rectangle" | "circle" | "text";
  animation: "shimmer" | "pulse" | "none";
  width: number;
  height: number;
}

export const Playground = definePlayground<SkeletonPlaygroundProps>({
  component: "Skeleton",
  module: "@punctul/core/skeleton",
  controls: {
    variant: {
      options: ["rectangle", "circle", "text"],
      default: "rectangle",
    },
    animation: {
      options: ["shimmer", "pulse", "none"],
      default: "shimmer",
    },
    width: {
      default: 260,
      min: 40,
      max: 400,
      step: 10,
    },
    height: {
      default: 72,
      min: 16,
      max: 200,
      step: 4,
    },
  },
  render: (values) => {
    const h = values.variant === "text" ? 18 : values.height;
    const w = values.variant === "circle" ? h : values.width;

    return <Skeleton variant={values.variant} animation={values.animation} width={w} height={h} />;
  },
});

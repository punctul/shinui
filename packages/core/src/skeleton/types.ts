import type { ComponentProps } from "react";

export type SkeletonAnimation = "shimmer" | "pulse" | "none";
export type SkeletonVariant = "rectangle" | "circle" | "text";

export interface SkeletonProps extends ComponentProps<"div"> {
  animation?: SkeletonAnimation;
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
}

import { cn } from "@punctul/shared/style";
import type { CSSProperties } from "react";
import type { SkeletonProps } from "./types";

/**
 * ShinUI Skeleton (Pure Server Component - 0 KB JS client).
 * Lightweight placeholder with hardware-accelerated shimmer or pulse effect.
 */
export function Skeleton({
  className,
  animation = "shimmer",
  variant = "rectangle",
  width,
  height,
  style,
  ...props
}: SkeletonProps) {
  const dynamicStyle: CSSProperties = {
    ...style,
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
  };

  return (
    <div
      className={cn("shin-skeleton", className)}
      style={dynamicStyle}
      aria-hidden="true"
      data-animation={animation}
      data-variant={variant}
      {...props}
    />
  );
}

import { cn } from "@punctul/shared/style";
import type { VisuallyHiddenProps } from "./types";

/**
 * ShinUI VisuallyHidden (Pure Server Component - 0 KB JS client).
 * Keeps live-region and auxiliary text in the accessibility tree only.
 */
export function VisuallyHidden({
  as: Component = "span",
  live,
  atomic = false,
  className,
  ...props
}: VisuallyHiddenProps) {
  return (
    <Component
      className={cn("shin-sr-text", className)}
      aria-live={live}
      aria-atomic={atomic || undefined}
      {...props}
    />
  );
}

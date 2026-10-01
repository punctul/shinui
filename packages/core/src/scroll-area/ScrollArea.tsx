import { cn } from "@punctul/shared/style";
import type { ScrollAreaProps } from "./types";

/**
 * ShinUI ScrollArea (Pure Server Component - 0 KB JS client).
 * Token-styled native scrolling: themed scrollbars, contained overscroll and a
 * stable gutter. No overlay thumb JavaScript — the platform scrollbar is used.
 */
export function ScrollArea({
  orientation = "vertical",
  viewportRef,
  className,
  children,
  ...props
}: ScrollAreaProps) {
  // A focusable, named scroll container should be a landmark region; an
  // unnamed one stays a generic container until the consumer labels it.
  const isLabelled =
    typeof props["aria-label"] === "string" || props["aria-labelledby"] !== undefined;

  return (
    <div
      ref={viewportRef}
      data-orientation={orientation}
      role={isLabelled ? "region" : undefined}
      // Keyboard users must be able to scroll the region (WCAG 2.1.1), so the
      // viewport stays focusable even when it is not a named landmark.
      tabIndex={0}
      className={cn("shin-scroll-area", className)}
      {...props}
    >
      {children}
    </div>
  );
}

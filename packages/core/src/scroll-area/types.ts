import type { ComponentProps, RefObject } from "react";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends ComponentProps<"div"> {
  /** Scroll axes (default: "vertical"). */
  orientation?: ScrollAreaOrientation;
  /** External ref to the scrollable viewport element. */
  viewportRef?: RefObject<HTMLDivElement | null>;
}

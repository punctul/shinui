import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, RefObject } from "react";

export type ScrollProgressPosition = "fixed" | "absolute";

export interface ScrollProgressProps extends Omit<ComponentProps<"div">, "children" | "color"> {
  /** Bar thickness in px (default: 2). */
  height?: number;
  /** Scroll container to track. Defaults to the document. */
  targetRef?: RefObject<HTMLElement | null> | undefined;
  /**
   * `"fixed"` pins the bar to the viewport (reading progress); `"absolute"`
   * positions it inside a relatively positioned demo/preview container.
   */
  position?: ScrollProgressPosition;
  /** Accessible name for the progressbar (default: "Reading progress"). */
  label?: string;
  /** Semantic intent token or custom CSS color for the progress bar. */
  color?: ShinColorProp | undefined;
  /**
   * `"js"` updates `aria-valuenow` and supports custom scroll containers.
   * `"css"` uses the compositor-only `animation-timeline: scroll(root)` path
   * (document scroll only) when supported, falling back to `"js"` automatically.
   */
  mode?: "js" | "css" | undefined;
}

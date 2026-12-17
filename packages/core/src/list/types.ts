import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

/** Marker treatment for a semantic list. */
export type ListMarker = "none" | "disc" | "decimal";

/** Vertical flow or wrapping horizontal flow. */
export type ListOrientation = "vertical" | "horizontal";

/** Density scale shared with the rest of ShinUI. */
export type ListDensity = ShinDensity;

/** Text tone for items and markers. */
export type ListTone = "default" | "muted";

/** Typographic scale for list content. */
export type ListSize = "sm" | "md" | "lg";

export interface ListProps extends Omit<ComponentProps<"ol">, "type"> {
  /**
   * Root element. Use `"ol"` when order matters.
   * @default "ul"
   */
  as?: "ul" | "ol" | undefined;
  /**
   * Marker style. Defaults to `"disc"` for `ul` and `"decimal"` for `ol`.
   */
  marker?: ListMarker | undefined;
  /** Layout direction (default: `"vertical"`). */
  orientation?: ListOrientation | undefined;
  /** Gap between items (default: `"default"`). */
  density?: ListDensity | undefined;
  /** Text tone applied to the root and markers (default: `"default"`). */
  tone?: ListTone | undefined;
  /** Typographic scale (default: `"md"`). */
  size?: ListSize | undefined;
  children?: ReactNode;
}

export interface ListItemProps extends ComponentProps<"li"> {}

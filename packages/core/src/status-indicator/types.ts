import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type StatusIndicatorType =
  | "online"
  | "offline"
  | "busy"
  | "away"
  | "syncing"
  | "danger"
  | "warning";

export type StatusIndicatorSize = "sm" | "md" | "lg";

export interface StatusIndicatorProps extends ComponentProps<"span"> {
  status?: StatusIndicatorType;
  size?: StatusIndicatorSize;
  ping?: boolean;
  /**
   * Announce status changes through a live region. Default false: a static
   * status dot should be discoverable, not announced on page load.
   */
  live?: boolean;
  label?: string;
  color?: ShinColorProp | undefined;
}

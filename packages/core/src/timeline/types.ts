import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type TimelineStatus = "default" | "success" | "warning" | "danger" | "info" | "pending";

export interface TimelineProps extends ComponentProps<"ol"> {
  density?: ShinDensity;
}

export interface TimelineItemProps extends Omit<ComponentProps<"li">, "title"> {
  title?: ReactNode;
  time?: ReactNode;
  status?: TimelineStatus;
  icon?: ReactNode;
  /** Replaces the default title/time header row. */
  headerSlot?: ReactNode;
}

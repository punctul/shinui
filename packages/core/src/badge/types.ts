import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type BadgeVariant = "solid" | "soft" | "outline" | "ghost";

export type BadgeDensity = ShinDensity;

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
  density?: BadgeDensity;
  color?: ShinColorProp | undefined;
  dot?: boolean;
  count?: number;
  overflowCount?: number;
  /** Logical inline-start slot. */
  startSlot?: ReactNode;
  /** Logical inline-end slot. */
  endSlot?: ReactNode;
  children?: ReactNode;
}

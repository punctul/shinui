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
  /** Logical inline-start slot; preferred over the deprecated `leftSlot` alias. */
  startSlot?: ReactNode;
  /** Logical inline-end slot; preferred over the deprecated `rightSlot` alias. */
  endSlot?: ReactNode;
  /** @deprecated Use `startSlot` instead. */
  leftSlot?: ReactNode;
  /** @deprecated Use `endSlot` instead. */
  rightSlot?: ReactNode;
  children?: ReactNode;
}

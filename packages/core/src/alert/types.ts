import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type AlertVariant = "soft" | "solid" | "outline";

type AlertHeadingLevel = "div" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface AlertProps extends ComponentProps<"div"> {
  variant?: AlertVariant;
  density?: ShinDensity;
  color?: ShinColorProp | undefined;
  /** Announce the alert as a live region (use for alerts inserted at runtime). */
  live?: boolean;
  /** Play slide-in entrance animation (opt-in so SSR banners mount calmly). */
  animate?: boolean;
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

export interface AlertTitleProps extends ComponentProps<"div"> {
  as?: AlertHeadingLevel;
  children?: ReactNode;
}

export interface AlertDescriptionProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

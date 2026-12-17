import type { ComponentProps, ReactNode } from "react";

/** Surface treatment for the navbar. `"ghost"` keeps only behavior/layout. */
export type NavbarVariant = "solid" | "blur" | "transparent" | "ghost";

export interface NavbarProps extends ComponentProps<"header"> {
  /** Surface treatment (default: "solid"). */
  variant?: NavbarVariant;
  /** Hide the bar when scrolling down, reveal when scrolling up (default: true). */
  hideOnScroll?: boolean;
  /** Scroll depth (px) that must be exceeded before hiding (default: 120). */
  hideThreshold?: number;
  children: ReactNode;
}

export interface NavbarInnerProps extends ComponentProps<"div"> {}

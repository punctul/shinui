import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type DescriptionListOrientation = "vertical" | "horizontal";

export interface DescriptionListProps extends ComponentProps<"dl"> {
  /** Stack term above description, or place them on one row (default: "vertical"). */
  orientation?: DescriptionListOrientation;
  /** Row padding and gap scale (default: "default"). */
  density?: ShinDensity;
  /** Draw a separator between rows. */
  divided?: boolean;
}

export interface DescriptionListItemProps extends ComponentProps<"div"> {}

export interface DescriptionListTermProps extends ComponentProps<"dt"> {}

export interface DescriptionListDescriptionProps extends ComponentProps<"dd"> {}

import type { ComponentProps } from "react";

export type EmptyStateVariant = "default" | "dashed" | "minimal";

export interface EmptyStateProps extends ComponentProps<"div"> {
  variant?: EmptyStateVariant;
}

export interface EmptyStateIconProps extends ComponentProps<"div"> {}

export type EmptyStateHeadingLevel = "h2" | "h3" | "h4" | "h5" | "h6";

export interface EmptyStateTitleProps extends ComponentProps<"h3"> {
  /** Heading level (default: "h3") so the title fits the document outline. */
  as?: EmptyStateHeadingLevel;
}

export interface EmptyStateDescriptionProps extends ComponentProps<"p"> {}

export interface EmptyStateActionsProps extends ComponentProps<"div"> {}

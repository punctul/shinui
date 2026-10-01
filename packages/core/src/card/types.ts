import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ElementType, ReactNode } from "react";

export type CardVariant = "default" | "elevated" | "glass" | "interactive";
export type CardDensity = ShinDensity;

export interface CardProps extends ComponentProps<"div"> {
  as?: ElementType;
  variant?: CardVariant;
  density?: CardDensity;
  /** Enable interactive hover/press lift on any surface variant (elevated, glass, etc.). */
  interactive?: boolean | undefined;
  children?: ReactNode;
}

export interface CardHeaderProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface CardTitleProps extends ComponentProps<"h3"> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  children?: ReactNode;
}

export interface CardDescriptionProps extends ComponentProps<"p"> {
  children?: ReactNode;
}

export interface CardContentProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface CardFooterProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

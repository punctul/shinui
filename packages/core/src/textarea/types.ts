import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type TextareaVariant = "default" | "filled" | "flush";
export type TextareaDensity = ShinDensity;

export interface TextareaProps extends ComponentProps<"textarea"> {
  variant?: TextareaVariant;
  density?: TextareaDensity;
  label?: ReactNode;
  error?: ReactNode;
  helperText?: ReactNode;
  autoResize?: boolean;
  showCount?: boolean;
}

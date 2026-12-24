import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type TextareaVariant = ShinFieldVariant;
export type TextareaDensity = ShinDensity;

export interface TextareaProps extends ComponentProps<"textarea"> {
  variant?: TextareaVariant;
  density?: TextareaDensity;
  label?: ReactNode;
  error?: ReactNode;
  helperText?: ReactNode;
  autoResize?: boolean;
  /** Live counter requires a controlled `value`; uncontrolled renders the max length. */
  showCount?: boolean;
}

import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type TextareaVariant = ShinFieldVariant;
export type TextareaDensity = ShinDensity;

export interface TextareaProps extends ComponentProps<"textarea"> {
  variant?: TextareaVariant;
  density?: TextareaDensity;
  label?: ReactNode;
  error?: ReactNode;
  /** Canonical helper text shown below the textarea when there is no error. */
  description?: ReactNode;
  /** @deprecated Use `description` instead. */
  helperText?: ReactNode;
  autoResize?: boolean;
  /** Live counter requires a controlled `value`; uncontrolled renders the max length. */
  showCount?: boolean;
}

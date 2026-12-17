import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type ProgressVariant = "primary" | "success" | "warning" | "danger";
export type ProgressDensity = ShinDensity;

export interface ProgressProps extends ComponentProps<"div"> {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  /**
   * @deprecated Use `color` instead. Kept as a preset alias of the matching
   * intent color; `color` wins when both are provided.
   */
  variant?: ProgressVariant;
  color?: ShinColorProp | undefined;
  density?: ProgressDensity;
  showValue?: boolean;
  formatValue?: (val: number, max: number) => string;
  label?: ReactNode;
  /** Accessible value text for indeterminate progress (default: "Loading..."). */
  indeterminateLabel?: string | undefined;
}

import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type ProgressVariant = "primary" | "success" | "warning" | "danger";
export type ProgressDensity = ShinDensity;

export interface ProgressProps extends ComponentProps<"div"> {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  variant?: ProgressVariant;
  color?: ShinColorProp | undefined;
  density?: ProgressDensity;
  showValue?: boolean;
  formatValue?: (val: number, max: number) => string;
  label?: ReactNode;
}

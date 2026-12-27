import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type CheckboxDensity = ShinDensity;

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type" | "size"> {
  density?: CheckboxDensity | undefined;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  color?: ShinColorProp | undefined;
}

import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type RadioGroupDensity = ShinDensity;
export type RadioGroupOrientation = "horizontal" | "vertical";
export type RadioGroupVariant = "default" | "soft" | "outline";

export interface RadioGroupProps extends Omit<ComponentProps<"div">, "onChange"> {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean | undefined;
  density?: RadioGroupDensity;
  orientation?: RadioGroupOrientation;
  /** Visual presentation. "soft" adds a sliding indicator; "outline" uses a boxed active fill. */
  variant?: RadioGroupVariant;
  color?: ShinColorProp | undefined;
  children?: ReactNode;
}

export interface RadioGroupItemProps extends Omit<ComponentProps<"input">, "type" | "size"> {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  color?: ShinColorProp | undefined;
}

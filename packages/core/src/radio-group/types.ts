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
  /** Group label rendered above the radios and wired via `aria-labelledby`. */
  label?: ReactNode;
  /** Canonical helper text shown below the group when there is no error. */
  description?: ReactNode;
  /** Validation message; sets invalid styling and `aria-invalid` on the group. */
  error?: ReactNode;
  children?: ReactNode;
}

export interface RadioGroupItemProps extends Omit<ComponentProps<"input">, "type" | "size"> {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  color?: ShinColorProp | undefined;
}

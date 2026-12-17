import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export interface OtpInputProps
  extends Omit<
    ComponentProps<"input">,
    "value" | "defaultValue" | "onChange" | "maxLength" | "type" | "size"
  > {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  onComplete?: ((value: string) => void) | undefined;
  length?: number | undefined;
  mask?: boolean | undefined;
  label?: ReactNode;
  error?: ReactNode;
  helperText?: ReactNode;
  density?: ShinDensity;
  variant?: ShinFieldVariant;
}

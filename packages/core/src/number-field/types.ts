import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export interface NumberFieldProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "type"> {
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  onValueChange?: ((value: number | null) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  locale?: string | undefined;
  format?: Intl.NumberFormatOptions | undefined;
  stepper?: boolean | undefined;
  clampOnBlur?: boolean | undefined;
  incrementLabel?: string | undefined;
  decrementLabel?: string | undefined;
  /** Multi-select mixed state: shows a placeholder and never emits on focus/blur alone. */
  mixed?: boolean | undefined;
  /** Placeholder and screen-reader value text for the mixed state (default: "Mixed"). */
  mixedLabel?: string | undefined;
  label?: ReactNode;
  error?: ReactNode;
  /** Canonical helper text shown below the input when there is no error. */
  description?: ReactNode;
  /** @deprecated Use `description` instead. */
  helperText?: ReactNode;
  density?: ShinDensity;
  variant?: ShinFieldVariant;
}

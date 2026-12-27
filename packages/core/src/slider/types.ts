import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

export type SliderDensity = ShinDensity;

export interface RangeSliderProps
  extends Omit<
    ComponentProps<"input">,
    | "type"
    | "size"
    | "onChange"
    | "value"
    | "defaultValue"
    | "min"
    | "max"
    | "step"
    | "disabled"
    | "id"
    | "style"
    | "aria-invalid"
  > {
  value?: [number, number] | undefined;
  defaultValue?: [number, number] | undefined;
  onValueChange?: ((value: [number, number]) => void) | undefined;
  min?: number;
  max?: number;
  step?: number;
  /** Minimum distance kept between the two thumbs (default: 0). */
  minGap?: number;
  label?: ReactNode;
  /** Canonical helper text shown below the range when there is no error. */
  description?: ReactNode;
  /** Validation message; sets invalid styling and `aria-invalid` on both inputs. */
  error?: ReactNode;
  showValue?: boolean;
  /** Floating value badges above each thumb while hovered or focused. */
  showValueTooltip?: boolean;
  formatValue?: (val: number) => string;
  color?: ShinColorProp | undefined;
  density?: SliderDensity | undefined;
  /** Accessible label for the upper-thumb input (default: "Maximum value"). */
  maxLabel?: string;
  /** Accessible label for the lower-thumb input (default: "Minimum value"). */
  minLabel?: string;
  "aria-invalid"?: boolean | "true" | "false" | undefined;
  disabled?: boolean;
  id?: string | undefined;
  style?: CSSProperties | undefined;
}

export interface SliderProps
  extends Omit<ComponentProps<"input">, "type" | "size" | "onChange" | "value" | "defaultValue"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  /** Canonical helper text shown below the slider when there is no error. */
  description?: ReactNode;
  /** Validation message; sets invalid styling and `aria-invalid` on the input. */
  error?: ReactNode;
  showValue?: boolean;
  /** Floating value tooltip rendered above the thumb while dragging or focused. */
  showValueTooltip?: boolean;
  formatValue?: (val: number) => string;
  color?: ShinColorProp | undefined;
  density?: SliderDensity | undefined;
}

import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type SliderDensity = ShinDensity;

export interface SliderProps
  extends Omit<ComponentProps<"input">, "type" | "size" | "onChange" | "value" | "defaultValue"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  showValue?: boolean;
  /** Floating value tooltip rendered above the thumb while dragging or focused. */
  showValueTooltip?: boolean;
  formatValue?: (val: number) => string;
  color?: ShinColorProp | undefined;
  density?: SliderDensity;
}

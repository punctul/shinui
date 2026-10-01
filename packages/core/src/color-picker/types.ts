import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export interface ColorSwatch {
  /** Any CSS color; the custom native input only round-trips concrete colors. */
  value: string;
  label: string;
}

export interface ColorPickerProps
  extends Omit<ComponentProps<"fieldset">, "onChange" | "children"> {
  label?: ReactNode;
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  swatches?: readonly ColorSwatch[] | undefined;
  /** Adds a native color input for custom colors. */
  allowCustom?: boolean | undefined;
  customLabel?: string | undefined;
  disabled?: boolean | undefined;
  /** Form field name for the submitted color value (hidden input). */
  name?: string | undefined;
  density?: ShinDensity | undefined;
  color?: ShinColorProp | undefined;
}

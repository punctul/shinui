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
  /** Canonical helper text shown below the label when there is no error. */
  description?: ReactNode;
  /** Validation message; sets invalid styling and `aria-invalid` on the fieldset. */
  error?: ReactNode;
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
  /** Opt-in RGBA mode: hex input + alpha slider; emits canonical lowercase `#rrggbbaa`. */
  alpha?: boolean | undefined;
  /** Show the hex text input without alpha editing; emits canonical lowercase `#rrggbb`. */
  hexInput?: boolean | undefined;
  /** Accessible label for the alpha slider (default: "Alpha"). */
  alphaLabel?: string | undefined;
  /** Accessible label for the hex text input (default: "Hex color"). */
  hexLabel?: string | undefined;
}

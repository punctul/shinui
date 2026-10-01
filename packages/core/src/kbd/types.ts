import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type KbdDensity = ShinDensity;

export interface KbdProps extends ComponentProps<"kbd"> {
  density?: KbdDensity;
  color?: ShinColorProp | undefined;
  children?: ReactNode;
}

import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type StatDensity = ShinDensity;
export type StatTrendDirection = "up" | "down" | "neutral";

export interface StatProps extends ComponentProps<"div"> {
  density?: StatDensity;
  color?: ShinColorProp | undefined;
}

export interface StatLabelProps extends ComponentProps<"span"> {}

export interface StatValueProps extends ComponentProps<"div"> {
  unit?: string;
  color?: ShinColorProp | undefined;
  /** Opt-in slide-in update animation when the value changes (default: false). */
  animate?: boolean;
}

export interface StatTrendProps extends ComponentProps<"span"> {
  trend: StatTrendDirection;
  value: string | number;
  color?: ShinColorProp | undefined;
  /** Opt-in slide-in update animation when the trend value changes (default: false). */
  animate?: boolean;
}

export interface StatHelpTextProps extends ComponentProps<"p"> {}

export interface StatChartProps extends ComponentProps<"div"> {}

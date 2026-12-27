import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type TabsVariant = "soft" | "line" | "outline";
export type TabsOrientation = "horizontal" | "vertical";
export type TabsDensity = ShinDensity;
export type TabsActivationMode = "automatic" | "manual";

export interface TabsProps extends Omit<ComponentProps<"div">, "onChange"> {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  variant?: TabsVariant;
  density?: TabsDensity;
  activationMode?: TabsActivationMode | undefined;
  color?: ShinColorProp | undefined;
  children?: ReactNode;
}

export interface TabsListProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface TabsTriggerProps extends Omit<ComponentProps<"button">, "value"> {
  value: string;
  color?: ShinColorProp | undefined;
  /** Logical inline-start slot; preferred over the deprecated `leftSlot` alias. */
  startSlot?: ReactNode;
  /** Logical inline-end slot; preferred over the deprecated `rightSlot` alias. */
  endSlot?: ReactNode;
  /** @deprecated Use `startSlot` instead. */
  leftSlot?: ReactNode;
  /** @deprecated Use `endSlot` instead. */
  rightSlot?: ReactNode;
  children?: ReactNode;
}

export interface TabsContentProps extends ComponentProps<"div"> {
  value: string;
  forceMount?: boolean;
  children?: ReactNode;
}

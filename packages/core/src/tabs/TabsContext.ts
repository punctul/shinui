import type { RovingRegistry } from "@punctul/primitives/a11y";
import type { ShinColorProp } from "@punctul/tokens";
import { createContext, use } from "react";
import type { TabsActivationMode, TabsDensity, TabsOrientation, TabsVariant } from "./types";

export interface TabsContextValue {
  value?: string;
  setValue: (value: string) => void;
  hasSwitched: boolean;
  orientation: TabsOrientation;
  variant: TabsVariant;
  density: TabsDensity | undefined;
  activationMode: TabsActivationMode;
  baseId: string;
  roving: RovingRegistry;
  color?: ShinColorProp | undefined;
}

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabsContext(): TabsContextValue {
  const ctx = use(TabsContext);
  if (!ctx) {
    throw new Error("ShinUI: Tabs components must be used within <Tabs>");
  }
  return ctx;
}

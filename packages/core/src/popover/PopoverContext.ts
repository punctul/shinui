import { createContext, use } from "react";
import type { PopoverContextValue } from "./types";

export const PopoverContext = createContext<PopoverContextValue | null>(null);

export function usePopoverContext(): PopoverContextValue {
  const context = use(PopoverContext);
  if (!context) {
    throw new Error("ShinUI: Popover subcomponents must be used within <Popover>");
  }
  return context;
}

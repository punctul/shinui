import { createContext, use } from "react";
import type { ContextMenuContextValue } from "./types";

export const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);

export function useContextMenuContext(): ContextMenuContextValue {
  const context = use(ContextMenuContext);
  if (!context) {
    throw new Error("ShinUI: ContextMenu subcomponents must be used within <ContextMenu>");
  }
  return context;
}

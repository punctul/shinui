import { createContext, use } from "react";
import type { CommandContextValue } from "./types";

export const CommandContext = createContext<CommandContextValue | null>(null);
export const CommandDialogContext = createContext(false);
export const CommandDialogCloseContext = createContext<(() => void) | null>(null);

export function useCommandContext(): CommandContextValue {
  const context = use(CommandContext);
  if (!context) {
    throw new Error("ShinUI: Command compound components must be rendered within <Command>.");
  }
  return context;
}

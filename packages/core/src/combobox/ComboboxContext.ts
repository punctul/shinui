import { createContext, use } from "react";
import type { ComboboxContextValue } from "./types";

export const ComboboxContext = createContext<ComboboxContextValue | null>(null);

export function useComboboxContext(): ComboboxContextValue {
  const context = use(ComboboxContext);
  if (!context) {
    throw new Error("ShinUI: Combobox compound components must be rendered within <Combobox>.");
  }
  return context;
}

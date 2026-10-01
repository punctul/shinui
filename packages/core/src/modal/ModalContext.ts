import { createContext, use } from "react";
import type { ModalContextValue } from "./types";

export const ModalContext = createContext<ModalContextValue | null>(null);

export function useModalContext(): ModalContextValue {
  const context = use(ModalContext);
  if (!context) {
    throw new Error("ShinUI: Modal subcomponents must be used within <Modal>");
  }
  return context;
}

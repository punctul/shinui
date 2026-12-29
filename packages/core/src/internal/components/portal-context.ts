import { createContext, use } from "react";

/**
 * Element that portalled overlay content should mount into. Native modal
 * `<dialog>`s live in the top layer and make everything outside them inert, so
 * overlays opened inside a dialog must portal into the dialog element itself
 * (defaulting to `document.body` otherwise).
 */
export const PortalTargetContext = createContext<HTMLElement | null>(null);

export function usePortalTarget(): HTMLElement | null {
  return use(PortalTargetContext);
}

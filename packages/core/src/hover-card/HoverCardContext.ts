import type { Placement, Strategy } from "@floating-ui/dom";
import { createContext, type RefObject, use } from "react";
import type {
  HoverContentHandlers,
  HoverTriggerHandlers,
} from "../internal/hooks/use-hover-surface";

export interface HoverCardContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  contentId: string;
  placement: Placement;
  strategy: Strategy;
  delayDuration: number;
  /** Closes the card after a short grace period (keeps it hoverable/persistent). */
  scheduleClose: () => void;
  /** Cancels a pending graceful close. */
  cancelClose: () => void;
  getTriggerHandlers: <T extends HTMLElement>(
    overrides?: HoverTriggerHandlers<T>,
  ) => HoverTriggerHandlers<T>;
  getContentHandlers: <T extends HTMLElement>(
    overrides?: HoverContentHandlers<T>,
  ) => HoverContentHandlers<T>;
}

export const HoverCardContext = createContext<HoverCardContextValue | null>(null);

export function useHoverCardContext(): HoverCardContextValue {
  const ctx = use(HoverCardContext);
  if (!ctx) {
    throw new Error("ShinUI: HoverCard components must be used within <HoverCard>");
  }
  return ctx;
}

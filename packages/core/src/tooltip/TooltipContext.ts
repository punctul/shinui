import type { Placement, Strategy } from "@floating-ui/dom";
import { createContext, type RefObject, use } from "react";
import type {
  HoverContentHandlers,
  HoverTriggerHandlers,
} from "../internal/hooks/use-hover-surface";

export interface TooltipContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  tooltipId: string;
  placement: Placement;
  strategy: Strategy;
  delayDuration: number;
  /** Closes the tooltip after a short grace period (keeps it hoverable/persistent). */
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

export const TooltipContext = createContext<TooltipContextValue | null>(null);

export function useTooltipContext(): TooltipContextValue {
  const ctx = use(TooltipContext);
  if (!ctx) {
    throw new Error("ShinUI: Tooltip components must be used within <Tooltip>");
  }
  return ctx;
}

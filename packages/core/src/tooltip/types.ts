import type { Placement, Strategy } from "@floating-ui/dom";
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { TriggerRender } from "../internal/render/render";

export interface TooltipProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayDuration?: number;
  placement?: Placement;
  strategy?: Strategy;
  children?: ReactNode;
}

export interface TooltipTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "data-state": "open" | "closed";
}

export interface TooltipTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<TooltipTriggerRenderProps>;
  /** Content forwarded into the rendered trigger element. */
  children?: ReactNode;
}

export interface TooltipContentProps extends ComponentProps<"div"> {
  sideOffset?: number;
  showArrow?: boolean;
  children?: ReactNode;
}

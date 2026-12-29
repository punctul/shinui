import type { Placement, Strategy } from "@floating-ui/dom";
import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ComponentPropsWithRef, ReactNode, RefObject } from "react";
import type { TriggerRender } from "../internal/render/render";

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  strategy?: Strategy;
  /** Density scope applied to the portaled content and its descendants. */
  density?: ShinDensity | undefined;
  children: ReactNode;
}

export interface PopoverTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "data-state": "open" | "closed";
}

export interface PopoverTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<PopoverTriggerRenderProps>;
  /** Content forwarded into the rendered trigger element. */
  children?: ReactNode;
}

export interface PopoverContentProps extends ComponentProps<"div"> {
  offsetValue?: number;
  forceMount?: boolean;
  /**
   * Move focus into the popover when it opens. Defaults to true when
   * `role="dialog"` (the default role), false otherwise.
   */
  autoFocus?: boolean | undefined;
  /** Explicit element to focus instead of the first focusable descendant. */
  initialFocus?: RefObject<HTMLElement | null> | undefined;
}

export interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  popoverId: string;
  placement: Placement;
  strategy: Strategy;
  density?: ShinDensity | undefined;
}

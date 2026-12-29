import type { Placement, Strategy } from "@floating-ui/dom";
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { TriggerRender } from "../internal/render/render";

export type HoverCardPlacement = Placement;
export type HoverCardStrategy = Strategy;

export interface HoverCardProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Stable id for the floating content (defaults to a generated id). */
  contentId?: string;
  /** Delay before opening on hover, in ms (default: 300). */
  delayDuration?: number;
  placement?: HoverCardPlacement;
  strategy?: HoverCardStrategy;
  children: ReactNode;
}

export interface HoverCardTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "data-state": "open" | "closed";
}

export interface HoverCardTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger — typically an anchor or
   * `<Link>`: `render={<Link href={href} />}`.
   */
  render?: TriggerRender<HoverCardTriggerRenderProps>;
  children?: ReactNode;
}

/**
 * Content surface for `HoverCard`.
 * Read-only preview (`role="tooltip"`): place interactive controls in a
 * `Popover` instead.
 */
export interface HoverCardContentProps extends ComponentProps<"div"> {
  /** Distance between trigger and card, in px (default: 8). */
  sideOffset?: number;
  /** Render a directional pointer arrow anchored to the trigger (default: false). */
  showArrow?: boolean;
}

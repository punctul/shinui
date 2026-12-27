import type { ReferenceElement } from "@floating-ui/dom";
import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode, RefObject } from "react";
import type { TriggerRender } from "../utils/render";

export interface ContextMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Density scope for the portaled menu items. */
  density?: ShinDensity | undefined;
  children: ReactNode;
}

export interface ContextMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Anchor for positioning: a virtual element at the pointer or the trigger element. */
  referenceRef: RefObject<ReferenceElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  /** Element that invoked the menu (pointer target or keyboard-invoked trigger) for focus restore. */
  invokerRef: RefObject<HTMLElement | null>;
  /** Bump to re-anchor an already-open menu to a new pointer position. */
  positionKey: number;
  bumpPosition: () => void;
  density?: ShinDensity | undefined;
}

export interface ContextMenuTriggerRenderProps extends ComponentProps<"div"> {
  "data-state": "open" | "closed";
}

export interface ContextMenuTriggerProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * Replaces the default wrapper `<div>`. Accepts an element or a function
   * receiving the merged trigger props (context menu + keyboard handlers).
   */
  render?: TriggerRender<ContextMenuTriggerRenderProps>;
  /** Content forwarded into the rendered trigger element. */
  children?: ReactNode;
}

export type ContextMenuContentProps = ComponentProps<"div">;

export interface ContextMenuItemProps extends ComponentProps<"button"> {
  onSelect?: () => void;
  disabled?: boolean;
  /** Logical inline-start slot; preferred over the deprecated `leftSlot` alias. */
  startSlot?: ReactNode;
  /** Logical inline-end slot; preferred over the deprecated `rightSlot` alias. */
  endSlot?: ReactNode;
  /** @deprecated Use `startSlot` instead. */
  leftSlot?: ReactNode;
  /** @deprecated Use `endSlot` instead. */
  rightSlot?: ReactNode;
  /** Close the menu after selection (default: true). */
  closeOnSelect?: boolean;
}

export type ContextMenuSeparatorProps = ComponentProps<"hr">;
export type ContextMenuLabelProps = ComponentProps<"div">;

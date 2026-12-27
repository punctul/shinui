import type { Placement } from "@floating-ui/dom";
import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { TriggerRender } from "../utils/render";

export interface DropdownMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  /** Density scope for the portaled menu items. */
  density?: ShinDensity | undefined;
  children: ReactNode;
}

export interface DropdownMenuTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "aria-haspopup": "menu";
  "data-state": "open" | "closed";
}

export interface DropdownMenuTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<DropdownMenuTriggerRenderProps>;
  /** Content forwarded into the rendered trigger element. */
  children?: ReactNode;
}

export interface DropdownMenuContentProps extends ComponentProps<"div"> {
  offsetValue?: number;
}

export interface DropdownMenuItemProps extends ComponentProps<"button"> {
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
  /** Keep the menu open after selection (default: true closes it). */
  closeOnSelect?: boolean;
}

export type DropdownMenuSeparatorProps = ComponentProps<"hr">;
export type DropdownMenuLabelProps = ComponentProps<"div">;

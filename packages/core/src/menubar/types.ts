import type { Placement } from "@floating-ui/dom";
import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { TriggerRender } from "../utils/render";

export type MenubarVariant = "surface" | "outline" | "ghost" | "glass";

export interface MenubarProps extends ComponentProps<"div"> {
  /** Bar surface treatment (default: "surface"). */
  variant?: MenubarVariant;
  /** Density scope for the bar and its portaled menus. */
  density?: ShinDensity | undefined;
}

export interface MenubarMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  children: ReactNode;
}

export interface MenubarTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "data-state": "open" | "closed";
  role: "menuitem";
}

export interface MenubarTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger. Accepts an element or a function
   * receiving the merged trigger props.
   */
  render?: TriggerRender<MenubarTriggerRenderProps>;
  /** Content forwarded into the rendered trigger element. */
  children?: ReactNode;
}

export type MenubarContentProps = ComponentProps<"div">;

export interface MenubarItemProps extends ComponentProps<"button"> {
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

export type MenubarSeparatorProps = ComponentProps<"hr">;
export type MenubarLabelProps = ComponentProps<"div">;

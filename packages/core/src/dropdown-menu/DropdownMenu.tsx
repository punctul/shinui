"use client";

import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { composeEventHandlers, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type KeyboardEvent, useCallback, useMemo, useRef } from "react";
import {
  MenuCheckboxItem,
  MenuCoreProvider,
  MenuItemBase,
  MenuLabelBase,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparatorBase,
  useMenuContentRef,
  useMenuCore,
  useMenuFocusRestore,
  useMenuRoving,
} from "../internal/menu/menu-core";
import { renderButtonTrigger } from "../internal/render/renderButtonTrigger";
import { Popover, PopoverContent } from "../popover/Popover";
import { usePopoverContext } from "../popover/PopoverContext";
import type {
  DropdownMenuContentProps,
  DropdownMenuProps,
  DropdownMenuTriggerProps,
  DropdownMenuTriggerRenderProps,
} from "./types";

export function DropdownMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  density,
  children,
}: DropdownMenuProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const openFocusTargetRef = useRef<"first" | "last">("first");
  const roving = useMenuRoving(!!open, "vertical", openFocusTargetRef);
  const closeMenu = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  return (
    <Popover open={!!open} onOpenChange={setOpen} placement={placement} density={density}>
      <MenuCoreProvider
        closeMenu={closeMenu}
        roving={roving}
        openFocusTargetRef={openFocusTargetRef}
      >
        {children}
      </MenuCoreProvider>
    </Popover>
  );
}

export function DropdownMenuTrigger({
  render,
  className,
  onClick,
  onKeyDown,
  ref: forwardedRef,
  children,
  ...props
}: DropdownMenuTriggerProps) {
  const { open, setOpen, triggerRef, contentRef, popoverId } = usePopoverContext();
  const menuCore = useMenuCore();
  useMenuFocusRestore(open, triggerRef, contentRef);

  const handleClick = () => {
    if (menuCore.openFocusTargetRef) {
      menuCore.openFocusTargetRef.current = "first";
    }
    setOpen((prev) => !prev);
  };

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
      menuCore.triggerRef.current = element;
    },
    [triggerRef, menuCore.triggerRef],
  );

  const mergedRef = useMemo(
    () => mergeRefs<HTMLButtonElement>(forwardedRef, setTriggerRef),
    [forwardedRef, setTriggerRef],
  );

  const triggerProps: DropdownMenuTriggerRenderProps = {
    ...props,
    ref: mergedRef,
    type: "button",
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": popoverId,
    "data-state": open ? "open" : "closed",
    onClick: composeEventHandlers(onClick, handleClick),
    onKeyDown: composeEventHandlers(onKeyDown, (event: KeyboardEvent<HTMLButtonElement>) => {
      // APG menu-button: ArrowDown/ArrowUp open the menu at first/last item.
      if (event.key === KEYS.ArrowDown || event.key === KEYS.ArrowUp) {
        event.preventDefault();
        if (menuCore.openFocusTargetRef) {
          menuCore.openFocusTargetRef.current = event.key === KEYS.ArrowUp ? "last" : "first";
        }
        setOpen(true);
      }
    }),
    className,
    children,
  };

  return renderButtonTrigger(triggerProps, render, children, { variant: "outline" });
}

export function DropdownMenuContent({
  className,
  ref: forwardedRef,
  children,
  ...props
}: DropdownMenuContentProps) {
  const mergedRef = useMenuContentRef<HTMLDivElement>(forwardedRef);

  return (
    <PopoverContent
      ref={mergedRef}
      role="menu"
      className={cn("shin-dropdown-menu", "shin-floating-surface", className)}
      {...props}
    >
      {children}
    </PopoverContent>
  );
}

export const DropdownMenuItem = MenuItemBase;
export const DropdownMenuCheckboxItem = MenuCheckboxItem;
export const DropdownMenuRadioGroup = MenuRadioGroup;
export const DropdownMenuRadioItem = MenuRadioItem;

export const DropdownMenuSeparator = MenuSeparatorBase;
export const DropdownMenuLabel = MenuLabelBase;

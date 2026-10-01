"use client";

import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { Popover, PopoverContent } from "../popover/Popover";
import { usePopoverContext } from "../popover/PopoverContext";
import {
  MenuCoreProvider,
  MenuItemBase,
  MenuLabelBase,
  MenuSeparatorBase,
  useMenuContentRef,
  useMenuCore,
  useMenuFocusRestore,
  useMenuRoving,
} from "../utils/menu-core";
import { renderButtonTrigger } from "../utils/renderButtonTrigger";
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
    <Popover open={!!open} onOpenChange={setOpen} placement={placement}>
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

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (menuCore.openFocusTargetRef) {
      menuCore.openFocusTargetRef.current = "first";
    }
    setOpen((prev) => !prev);
    onClick?.(event);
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
    onClick: handleClick,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      // APG menu-button: ArrowDown/ArrowUp open the menu at first/last item.
      if (event.key === KEYS.ArrowDown || event.key === KEYS.ArrowUp) {
        event.preventDefault();
        if (menuCore.openFocusTargetRef) {
          menuCore.openFocusTargetRef.current = event.key === KEYS.ArrowUp ? "last" : "first";
        }
        setOpen(true);
      }
      onKeyDown?.(event);
    },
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

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<"hr">) {
  return <MenuSeparatorBase className={className} {...props} />;
}

export function DropdownMenuLabel({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <MenuLabelBase className={className} {...props}>
      {children}
    </MenuLabelBase>
  );
}

"use client";

import { useRegisterRovingItem } from "@punctul/primitives/a11y";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { getNodeText, isRtlElement, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useId,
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
import {
  MenubarContext,
  MenubarMenuContext,
  useMenubarContext,
  useMenubarMenuContext,
} from "./MenubarContext";
import type {
  MenubarContentProps,
  MenubarMenuProps,
  MenubarProps,
  MenubarTriggerProps,
  MenubarTriggerRenderProps,
} from "./types";

/**
 * ShinUI Menubar.
 * Horizontal `role="menubar"` with roving focus between triggers; each menu is
 * an anchored popover sharing the internal menu core with DropdownMenu.
 */
export function Menubar({
  variant = "surface",
  density,
  className,
  children,
  ...props
}: MenubarProps) {
  const roving = useMenuRoving(false, "horizontal");
  const menuOrderRef = useRef<string[]>([]);
  const menuSettersRef = useRef<Map<string, (open: boolean) => void>>(new Map());
  const openMenusRef = useRef<Set<string>>(new Set());
  const disabledMenusRef = useRef<Set<string>>(new Set());
  const menuTriggerIdsRef = useRef<Map<string, string>>(new Map());

  const registerMenu = useCallback((id: string, setOpen: (open: boolean) => void): number => {
    if (!menuSettersRef.current.has(id)) {
      menuOrderRef.current = [...menuOrderRef.current, id];
    }
    menuSettersRef.current.set(id, setOpen);
    return menuOrderRef.current.indexOf(id);
  }, []);

  const unregisterMenu = useCallback((id: string) => {
    menuSettersRef.current.delete(id);
    openMenusRef.current.delete(id);
    disabledMenusRef.current.delete(id);
    menuTriggerIdsRef.current.delete(id);
    menuOrderRef.current = menuOrderRef.current.filter((menuId) => menuId !== id);
  }, []);

  const setMenuDisabled = useCallback((id: string, isDisabled: boolean) => {
    if (isDisabled) {
      disabledMenusRef.current.add(id);
    } else {
      disabledMenusRef.current.delete(id);
    }
  }, []);

  const setMenuTriggerId = useCallback((menuId: string, triggerId: string) => {
    menuTriggerIdsRef.current.set(menuId, triggerId);
  }, []);

  const notifyMenuOpen = useCallback((id: string, isOpen: boolean) => {
    if (isOpen) {
      openMenusRef.current.add(id);
    } else {
      openMenusRef.current.delete(id);
    }
  }, []);

  const openAdjacent = useCallback(
    (fromId: string, delta: number) => {
      const order = menuOrderRef.current;
      const index = order.indexOf(fromId);
      if (index === -1 || order.length === 0) return;

      for (let step = 1; step < order.length; step++) {
        const nextIndex = (index + delta * step + order.length) % order.length;
        const nextId = order[nextIndex];
        if (!nextId || nextId === fromId) continue;
        if (!menuSettersRef.current.has(nextId)) continue;
        if (disabledMenusRef.current.has(nextId)) continue;
        const triggerId = menuTriggerIdsRef.current.get(nextId);
        if (!triggerId || roving.getItemIndex(triggerId) === -1) continue;
        // Move focus to the next trigger before closing the old menu so its
        // focus-restore effect doesn't pull the roving tab stop back.
        roving.focusItem(triggerId);
        menuSettersRef.current.get(fromId)?.(false);
        menuSettersRef.current.get(nextId)?.(true);
        return;
      }
    },
    [roving],
  );

  // APG: only one menubar menu may be open at a time.
  const closeOthers = useCallback((exceptId: string) => {
    menuSettersRef.current.forEach((setter, menuId) => {
      if (menuId !== exceptId) setter(false);
    });
  }, []);

  const openOnHover = useCallback(
    (targetId: string) => {
      if (disabledMenusRef.current.has(targetId)) return;
      if (openMenusRef.current.size === 0 || openMenusRef.current.has(targetId)) return;
      closeOthers(targetId);
      menuSettersRef.current.get(targetId)?.(true);
    },
    [closeOthers],
  );

  const contextValue = useMemo(
    () => ({
      roving,
      density,
      registerMenu,
      unregisterMenu,
      openAdjacent,
      closeOthers,
      notifyMenuOpen,
      setMenuDisabled,
      setMenuTriggerId,
      openOnHover,
    }),
    [
      roving,
      density,
      registerMenu,
      unregisterMenu,
      openAdjacent,
      closeOthers,
      notifyMenuOpen,
      setMenuDisabled,
      setMenuTriggerId,
      openOnHover,
    ],
  );

  return (
    <MenubarContext value={contextValue}>
      <div
        role="menubar"
        data-variant={variant}
        data-density={density}
        className={cn("shin-menubar", className)}
        {...props}
      >
        {children}
      </div>
    </MenubarContext>
  );
}

export function MenubarMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  children,
}: MenubarMenuProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const id = useId();
  const menubar = useMenubarContext();
  const openFocusTargetRef = useRef<"first" | "last">("first");
  const roving = useMenuRoving(!!open, "vertical", openFocusTargetRef);
  const closeMenu = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  useEffect(() => {
    menubar.registerMenu(id, setOpen);
    return () => menubar.unregisterMenu(id);
  }, [id, menubar.registerMenu, menubar.unregisterMenu, setOpen]);

  useEffect(() => {
    menubar.notifyMenuOpen(id, !!open);
  }, [id, open, menubar.notifyMenuOpen]);

  return (
    <Popover open={!!open} onOpenChange={setOpen} placement={placement} density={menubar.density}>
      <MenubarMenuContext value={{ id, open: !!open, setOpen }}>
        <MenuCoreProvider
          closeMenu={closeMenu}
          roving={roving}
          openFocusTargetRef={openFocusTargetRef}
        >
          {children}
        </MenuCoreProvider>
      </MenubarMenuContext>
    </Popover>
  );
}

export function MenubarTrigger({
  render,
  className,
  onClick,
  onKeyDown,
  onFocus,
  onPointerEnter,
  ref: forwardedRef,
  children,
  ...props
}: MenubarTriggerProps) {
  const { open, setOpen, triggerRef, contentRef, popoverId } = usePopoverContext();
  const menubar = useMenubarContext();
  const menu = useMenubarMenuContext();
  const menuCore = useMenuCore();

  const id = useId();
  const nodeRef = useRef<HTMLButtonElement | null>(null);
  const { getItemProps } = menubar.roving;
  const isDisabled = Boolean(props.disabled);

  useEffect(() => {
    menubar.setMenuDisabled(menu.id, isDisabled);
    return () => menubar.setMenuDisabled(menu.id, false);
  }, [menubar.setMenuDisabled, menu.id, isDisabled]);

  useEffect(() => {
    menubar.setMenuTriggerId(menu.id, id);
  }, [menubar.setMenuTriggerId, menu.id, id]);

  useRegisterRovingItem(menubar.roving, id, nodeRef, isDisabled, getNodeText(children));

  useMenuFocusRestore(open, triggerRef, contentRef);

  const rovingProps = getItemProps(id);

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
      menuCore.triggerRef.current = element;
    },
    [triggerRef, menuCore.triggerRef],
  );

  const mergedRef = useMemo(
    () => mergeRefs<HTMLButtonElement>(forwardedRef, nodeRef, setTriggerRef, rovingProps?.ref),
    [forwardedRef, setTriggerRef, rovingProps?.ref],
  );

  const triggerProps: MenubarTriggerRenderProps = {
    ...props,
    ref: mergedRef,
    type: "button",
    role: "menuitem",
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": popoverId,
    "data-state": open ? "open" : "closed",
    tabIndex: rovingProps?.tabIndex ?? 0,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      if (menuCore.openFocusTargetRef) {
        menuCore.openFocusTargetRef.current = "first";
      }
      if (open) {
        setOpen(false);
      } else {
        menubar.closeOthers(menu.id);
        setOpen(true);
      }
      onClick?.(event);
    },
    onPointerEnter: (event) => {
      if (event.pointerType === "mouse") {
        menubar.openOnHover(menu.id);
      }
      onPointerEnter?.(event);
    },
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (
        event.key === KEYS.ArrowDown ||
        event.key === KEYS.ArrowUp ||
        event.key === KEYS.Enter ||
        event.key === KEYS.Space
      ) {
        event.preventDefault();
        if (menuCore.openFocusTargetRef) {
          menuCore.openFocusTargetRef.current = event.key === KEYS.ArrowUp ? "last" : "first";
        }
        menubar.closeOthers(menu.id);
        setOpen(true);
      } else if (event.key === KEYS.Tab) {
        // APG: Tab closes the open menu and lets focus continue naturally.
        setOpen(false);
      } else {
        rovingProps?.onKeyDown(event);
      }
      onKeyDown?.(event);
    },
    onFocus: (event) => {
      rovingProps?.onFocus();
      onFocus?.(event);
    },
    className,
    children,
  };

  return renderButtonTrigger(triggerProps, render, children, { variant: open ? "soft" : "ghost" });
}

export function MenubarContent({
  className,
  ref: forwardedRef,
  children,
  onKeyDown,
  ...props
}: MenubarContentProps) {
  const menu = useMenubarMenuContext();
  const menubar = useMenubarContext();
  const { triggerRef } = usePopoverContext();
  const mergedRef = useMenuContentRef<HTMLDivElement>(forwardedRef);

  return (
    <PopoverContent
      ref={mergedRef}
      role="menu"
      {...props}
      className={cn("shin-menubar-content", "shin-floating-surface", className)}
      onKeyDown={(event) => {
        if (event.key === KEYS.Tab) {
          // APG: Tab closes the open menu and lets focus continue naturally.
          menu.setOpen(false);
        } else if (event.key === KEYS.ArrowRight || event.key === KEYS.ArrowLeft) {
          event.preventDefault();
          const forward = isRtlElement(triggerRef.current ?? event.currentTarget)
            ? event.key === KEYS.ArrowLeft
            : event.key === KEYS.ArrowRight;
          menubar.openAdjacent(menu.id, forward ? 1 : -1);
        }
        onKeyDown?.(event);
      }}
    >
      {children}
    </PopoverContent>
  );
}

export const MenubarItem = MenuItemBase;
export const MenubarSeparator = MenuSeparatorBase;
export const MenubarLabel = MenuLabelBase;

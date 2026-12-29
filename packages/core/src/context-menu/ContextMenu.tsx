"use client";

import type { VirtualElement } from "@floating-ui/dom";
import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { composeEventHandlers } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Portal } from "../internal/components/Portal";
import { useInheritedDensity } from "../internal/hooks/use-inherited-density";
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
  useMenuRoving,
} from "../internal/menu/menu-core";
import { renderTrigger } from "../internal/render/renderTrigger";
import { ContextMenuContext, useContextMenuContext } from "./ContextMenuContext";
import type {
  ContextMenuContentProps,
  ContextMenuProps,
  ContextMenuTriggerProps,
  ContextMenuTriggerRenderProps,
} from "./types";

function createPointerReference(x: number, y: number): VirtualElement {
  return {
    getBoundingClientRect: () => new DOMRect(x, y, 0, 0),
  };
}

/**
 * ShinUI ContextMenu.
 * Right-click / context-menu-key menu anchored to the pointer position via a
 * floating-ui virtual element. Shares roving focus and item behaviour with
 * DropdownMenu and Menubar through the internal menu core.
 */
export function ContextMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  density,
  children,
}: ContextMenuProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const referenceRef = useRef<VirtualElement | Element | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  const invokerRef = useRef<HTMLElement | null>(null);
  const roving = useMenuRoving(!!open);
  const closeMenu = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  // Bumped whenever the menu is re-invoked so an already-open menu re-anchors
  // to the new pointer position (setOpen(true) alone is a no-op).
  const [positionKey, setPositionKey] = useState(0);
  const bumpPosition = useCallback(() => setPositionKey((key) => key + 1), []);
  const resolvedDensity = useInheritedDensity(density, invokerRef, !!open);

  const contextValue = useMemo(
    () => ({
      open: !!open,
      setOpen,
      referenceRef,
      contentRef,
      invokerRef,
      positionKey,
      bumpPosition,
      density: resolvedDensity,
    }),
    [open, setOpen, positionKey, bumpPosition, resolvedDensity],
  );

  return (
    <ContextMenuContext value={contextValue}>
      <MenuCoreProvider closeMenu={closeMenu} roving={roving}>
        {children}
      </MenuCoreProvider>
    </ContextMenuContext>
  );
}

export function ContextMenuTrigger({
  render,
  className,
  onContextMenu,
  onKeyDown,
  ref: forwardedRef,
  children,
  ...props
}: ContextMenuTriggerProps) {
  const { open, setOpen, referenceRef, invokerRef, bumpPosition } = useContextMenuContext();
  const menuCore = useMenuCore();
  const mergedTriggerRef = useMergedRefs<HTMLDivElement>(
    forwardedRef,
    invokerRef as typeof forwardedRef,
    menuCore.triggerRef as typeof forwardedRef,
  );

  // Keyboard activation anchors the menu to the trigger itself;
  // pointer right-click keeps anchoring to the pointer position.
  const openAtElement = (element: HTMLElement) => {
    invokerRef.current = element;
    menuCore.triggerRef.current = element;
    referenceRef.current = element;
    bumpPosition();
    setOpen(true);
  };

  const triggerProps: ContextMenuTriggerRenderProps = {
    ...props,
    ref: mergedTriggerRef,
    // A bare <div> cannot receive keyboard focus, so the ContextMenu key /
    // Shift+F10 handler would never fire without an explicit tab stop.
    tabIndex: props.tabIndex ?? 0,
    "data-state": open ? "open" : "closed",
    onContextMenu: composeEventHandlers(onContextMenu, (event: MouseEvent<HTMLDivElement>) => {
      event.preventDefault();
      invokerRef.current = event.currentTarget;
      menuCore.triggerRef.current = event.currentTarget;
      referenceRef.current = createPointerReference(event.clientX, event.clientY);
      bumpPosition();
      setOpen(true);
    }),
    onKeyDown: composeEventHandlers(onKeyDown, (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === KEYS.ContextMenu || (event.shiftKey && event.key === KEYS.F10)) {
        event.preventDefault();
        openAtElement(event.currentTarget);
      }
    }),
    className,
    children,
  };

  return renderTrigger(render, triggerProps, children, "div");
}

export function ContextMenuContent({
  className,
  style,
  ref: forwardedRef,
  children,
  ...props
}: ContextMenuContentProps) {
  const { open, setOpen, referenceRef, contentRef, invokerRef, positionKey, density } =
    useContextMenuContext();

  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange: setOpen,
    referenceRef,
    contentRef,
    ignoreRefs: [invokerRef],
    ignoreSecondaryPointerDown: true,
    // Escape returns focus to the invoking element; pointer dismissal does not steal focus.
    restoreFocusOnEscape: invokerRef,
    focusOut: true,
    placement: "bottom-start",
    strategy: "fixed",
    offset: 2,
    padding: 8,
    updateKey: positionKey,
  });
  const menuContentRef = useMenuContentRef<HTMLDivElement>(surfaceRef);
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, menuContentRef);

  // A fixed-position pointer menu detaches from its click point when the page
  // scrolls. Close only on document-level scrolling (inner list scrolls and
  // item focus must not dismiss the menu).
  useEffect(() => {
    if (!open) return;
    const handleScroll = (event: Event) => {
      const target = event.target as Node | null;
      if (target !== document && target !== document.documentElement && target !== document.body) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", handleScroll, { capture: true });
  }, [open, setOpen]);

  if (!present) return null;

  return (
    <Portal>
      <div
        ref={mergedSurfaceRef}
        {...props}
        role="menu"
        data-state={state}
        data-density={density}
        inert={!open || undefined}
        className={cn(
          "shin-context-menu",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
        style={{ position: "fixed", ...style }}
      >
        {children}
      </div>
    </Portal>
  );
}

export const ContextMenuItem = MenuItemBase;
export const ContextMenuCheckboxItem = MenuCheckboxItem;
export const ContextMenuRadioGroup = MenuRadioGroup;
export const ContextMenuRadioItem = MenuRadioItem;
export const ContextMenuSeparator = MenuSeparatorBase;
export const ContextMenuLabel = MenuLabelBase;

"use client";

import {
  type RovingRegistry,
  useRegisterRovingItem,
  useRovingRegistry,
} from "@punctul/primitives/a11y";
import { getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";

/**
 * Shared roving-focus registry for menu surfaces (DropdownMenu, ContextMenu,
 * Menubar). Items register themselves by id and receive roving tabindex props;
 * the first (or last, when opened via ArrowUp) item is focused whenever the menu opens.
 */
export function useMenuRoving(
  open: boolean,
  orientation = "vertical",
  openFocusTargetRef?: RefObject<"first" | "last">,
): RovingRegistry {
  const registry = useRovingRegistry(
    orientation === "horizontal" ? "horizontal" : "vertical",
    true,
    { typeahead: true },
  );

  // Focus the first or last item once the menu opens. Child registration effects run
  // before this parent effect, so the item list is already populated — no
  // timers and no re-focus when items change while the menu stays open.
  const didFocusOnOpenRef = useRef(false);
  useEffect(() => {
    if (!open) {
      didFocusOnOpenRef.current = false;
      return;
    }
    if (didFocusOnOpenRef.current || registry.itemCount === 0) return;
    didFocusOnOpenRef.current = true;
    const target = openFocusTargetRef?.current === "last" ? registry.itemCount - 1 : 0;
    if (openFocusTargetRef) {
      openFocusTargetRef.current = "first";
    }
    // A menu is portalled and only positioned after floating-ui resolves, so
    // focusing an item with the browser's default scroll would yank the page
    // towards the node's pre-position location.
    registry.focusIndex(target, { preventScroll: true });
  }, [open, registry.itemCount, registry.focusIndex, openFocusTargetRef]);

  return registry;
}

interface MenuCoreValue {
  closeMenu: () => void;
  roving: RovingRegistry;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  openFocusTargetRef?: RefObject<"first" | "last"> | undefined;
}

const MenuCoreContext = createContext<MenuCoreValue | null>(null);

export interface MenuCoreProviderProps {
  closeMenu: () => void;
  roving: RovingRegistry;
  openFocusTargetRef?: RefObject<"first" | "last"> | undefined;
  children: ReactNode;
}

export function MenuCoreProvider({
  closeMenu,
  roving,
  openFocusTargetRef,
  children,
}: MenuCoreProviderProps) {
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);

  const closeWithFocusRestore = useCallback(() => {
    // Restore focus to the trigger BEFORE closing updates `inert` on the menu
    // content, otherwise the browser blurs the focused menuitem to document.body.
    const active = typeof document !== "undefined" ? document.activeElement : null;
    const focusWasInMenu = active instanceof Node && Boolean(contentRef.current?.contains(active));
    if (focusWasInMenu || active === triggerRef.current) {
      triggerRef.current?.focus();
    }
    closeMenu();
  }, [closeMenu]);

  const value = useMemo(
    () => ({
      closeMenu: closeWithFocusRestore,
      roving,
      triggerRef,
      contentRef,
      openFocusTargetRef,
    }),
    [closeWithFocusRestore, roving, openFocusTargetRef],
  );
  return <MenuCoreContext value={value}>{children}</MenuCoreContext>;
}

export function useMenuCore(): MenuCoreValue {
  const context = use(MenuCoreContext);
  if (!context) {
    throw new Error("ShinUI: menu item components must be used within a menu root");
  }
  return context;
}

/**
 * Restores focus to a menu trigger when an open menu closes with focus still
 * inside it (e.g. Escape or item selection), leaving outside clicks undisturbed.
 */
export function useMenuFocusRestore(
  open: boolean,
  triggerRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
): void {
  const wasOpenRef = useRef(open);
  useEffect(() => {
    if (wasOpenRef.current && !open) {
      const active = typeof document !== "undefined" ? document.activeElement : null;
      const focusWasInMenu =
        active instanceof Node && Boolean(contentRef.current?.contains(active));
      if (focusWasInMenu || active === triggerRef.current) {
        triggerRef.current?.focus();
      }
    }
    wasOpenRef.current = open;
  }, [open, triggerRef, contentRef]);
}

/** Wires a menu content element's ref into `useMenuCore().contentRef`. */
export function useMenuContentRef<T extends HTMLElement = HTMLDivElement>(
  forwardedRef?: Ref<T | null> | undefined,
) {
  const menuCore = useMenuCore();
  const setMenuContentRef = useCallback(
    (node: T | null) => {
      menuCore.contentRef.current = node;
    },
    [menuCore.contentRef],
  );
  return useMemo(
    () => mergeRefs<T>(forwardedRef, setMenuContentRef),
    [forwardedRef, setMenuContentRef],
  );
}

export interface MenuItemBaseProps extends Omit<ComponentProps<"button">, "onSelect"> {
  onSelect?: (() => void) | undefined;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  /** Close the owning menu after selection (default: true). */
  closeOnSelect?: boolean;
}

/**
 * Shared menu item: roving focus, highlight state, slot layout and
 * close-on-select behaviour. Every menu surface uses the same structural
 * `shin-menu-item` classes so the item skin cannot drift between DropdownMenu,
 * ContextMenu and Menubar.
 */
export function MenuItemBase({
  className,
  onSelect,
  onClick,
  onKeyDown,
  onFocus,
  onPointerMove,
  ref,
  disabled = false,
  leftSlot,
  rightSlot,
  closeOnSelect = true,
  children,
  ...props
}: MenuItemBaseProps) {
  const { roving, closeMenu } = useMenuCore();
  const { getItemProps, getItemIndex, focusedIndex } = roving;

  const id = useId();
  const nodeRef = useRef<HTMLButtonElement | null>(null);
  useRegisterRovingItem(roving, id, nodeRef, disabled, getNodeText(children));

  const itemRovingProps = getItemProps(id);
  const itemIndex = getItemIndex(id);
  const isHighlighted = itemIndex !== -1 && focusedIndex === itemIndex;

  const mergedRef = useMemo(
    () => mergeRefs<HTMLButtonElement>(ref, nodeRef, itemRovingProps?.ref),
    [ref, itemRovingProps?.ref],
  );

  return (
    <button
      {...props}
      ref={mergedRef}
      type="button"
      role="menuitem"
      disabled={disabled}
      data-disabled={disabled ? "true" : undefined}
      data-highlighted={isHighlighted ? "true" : undefined}
      className={cn("shin-menu-item", className)}
      onClick={(event) => {
        if (disabled) return;
        onClick?.(event);
        onSelect?.();
        if (closeOnSelect) {
          closeMenu();
        }
      }}
      tabIndex={itemRovingProps?.tabIndex ?? -1}
      onKeyDown={(event) => {
        itemRovingProps?.onKeyDown(event);
        onKeyDown?.(event);
      }}
      onFocus={(event) => {
        itemRovingProps?.onFocus();
        onFocus?.(event);
      }}
      onPointerMove={(event) => {
        if (
          event.pointerType === "mouse" &&
          !disabled &&
          itemIndex !== -1 &&
          focusedIndex !== itemIndex
        ) {
          roving.focusIndex(itemIndex, { preventScroll: true });
        }
        onPointerMove?.(event);
      }}
    >
      {leftSlot && <span className="shin-slot shin-menu-item-slot-left">{leftSlot}</span>}
      <span className="shin-menu-item-text">{children}</span>
      {rightSlot && <span className="shin-slot shin-menu-item-slot-right">{rightSlot}</span>}
    </button>
  );
}

/** Shared menu separator skin used by every menu surface. */
export function MenuSeparatorBase({ className, ...props }: ComponentProps<"hr">) {
  return <hr className={cn("shin-menu-separator", className)} {...props} />;
}

/** Shared menu label skin used by every menu surface. */
export function MenuLabelBase({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div role="presentation" className={cn("shin-menu-label", className)} {...props}>
      {children}
    </div>
  );
}

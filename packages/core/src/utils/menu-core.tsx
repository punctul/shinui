"use client";

import {
  type RovingRegistry,
  useRegisterRovingItem,
  useRovingRegistry,
} from "@punctul/primitives/a11y";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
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
  lastPointerRef: RefObject<{ x: number; y: number } | null>;
  openFocusTargetRef?: RefObject<"first" | "last"> | undefined;
}

const MenuCoreContext = createContext<MenuCoreValue | null>(null);

interface MenuCoreProviderProps {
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
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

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
      lastPointerRef,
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

interface MenuItemBaseProps extends Omit<ComponentProps<"button">, "onSelect"> {
  onSelect?: (() => void) | undefined;
  /** Logical inline-start slot; preferred over the deprecated `leftSlot` alias. */
  startSlot?: ReactNode;
  /** Logical inline-end slot; preferred over the deprecated `rightSlot` alias. */
  endSlot?: ReactNode;
  /** @deprecated Use `startSlot` instead. */
  leftSlot?: ReactNode;
  /** @deprecated Use `endSlot` instead. */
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
  role = "menuitem",
  disabled = false,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  closeOnSelect = true,
  children,
  ...props
}: MenuItemBaseProps) {
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;
  const { roving, closeMenu, lastPointerRef } = useMenuCore();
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
      role={role}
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
        if (event.key === KEYS.Tab) {
          closeMenu();
          return;
        }
        itemRovingProps?.onKeyDown(event);
        onKeyDown?.(event);
      }}
      onFocus={(event) => {
        itemRovingProps?.onFocus();
        onFocus?.(event);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") {
          const prev = lastPointerRef.current;
          const moved = !prev || prev.x !== event.clientX || prev.y !== event.clientY;
          lastPointerRef.current = { x: event.clientX, y: event.clientY };
          if (moved && !disabled && itemIndex !== -1 && focusedIndex !== itemIndex) {
            roving.focusIndex(itemIndex, { preventScroll: true });
          }
        }
        onPointerMove?.(event);
      }}
    >
      {leadingSlot && <span className="shin-slot shin-menu-item-slot-left">{leadingSlot}</span>}
      <span className="shin-menu-item-text">{children}</span>
      {trailingSlot && <span className="shin-slot shin-menu-item-slot-right">{trailingSlot}</span>}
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

export interface MenuCheckboxItemProps extends Omit<MenuItemBaseProps, "role"> {
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** Shared checkable menu item (`role="menuitemcheckbox"`). */
export function MenuCheckboxItem({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  onSelect,
  leftSlot,
  closeOnSelect = false,
  children,
  ...props
}: MenuCheckboxItemProps) {
  const [checked, setChecked] = useControllableState<boolean | "indeterminate">({
    value: controlledChecked,
    defaultValue: defaultChecked,
    isControlled: controlledChecked !== undefined,
    onChange: (next) => {
      if (typeof next === "boolean") onCheckedChange?.(next);
    },
  });
  const isIndeterminate = checked === "indeterminate";
  const indicator = (
    <span className="shin-menu-item-indicator" aria-hidden="true">
      {isIndeterminate ? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M4 8h8" strokeLinecap="round" />
        </svg>
      ) : checked ? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
  return (
    <MenuItemBase
      role="menuitemcheckbox"
      aria-checked={isIndeterminate ? "mixed" : Boolean(checked)}
      closeOnSelect={closeOnSelect}
      leftSlot={leftSlot ?? indicator}
      onSelect={() => {
        setChecked(isIndeterminate ? true : !checked);
        onSelect?.();
      }}
      {...props}
    >
      {children}
    </MenuItemBase>
  );
}

interface MenuRadioContextValue {
  value: string | undefined;
  setValue: (next: string) => void;
}

const MenuRadioContext = createContext<MenuRadioContextValue | null>(null);

export interface MenuRadioGroupProps extends ComponentProps<"div"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** Shared radio group inside menus (`role="group"`). */
export function MenuRadioGroup({
  value: controlledValue,
  defaultValue,
  onValueChange,
  children,
  ...props
}: MenuRadioGroupProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });
  const ctx = useMemo(
    () => ({ value, setValue: (next: string) => setValue(next) }),
    [value, setValue],
  );
  return (
    <MenuRadioContext value={ctx}>
      {/* biome-ignore lint/a11y/useSemanticElements: ARIA menu radio group */}
      <div role="group" {...props}>
        {children}
      </div>
    </MenuRadioContext>
  );
}

export interface MenuRadioItemProps extends Omit<MenuItemBaseProps, "role"> {
  value: string;
}

/** Shared radio item inside `MenuRadioGroup` (`role="menuitemradio"`). */
export function MenuRadioItem({
  value: itemValue,
  onSelect,
  leftSlot,
  closeOnSelect = false,
  children,
  ...props
}: MenuRadioItemProps) {
  const radio = use(MenuRadioContext);
  const isChecked = radio?.value === itemValue;
  const indicator = (
    <span className="shin-menu-item-indicator" aria-hidden="true">
      {isChecked ? (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <circle cx="8" cy="8" r="3.5" />
        </svg>
      ) : null}
    </span>
  );
  return (
    <MenuItemBase
      role="menuitemradio"
      aria-checked={isChecked}
      closeOnSelect={closeOnSelect}
      leftSlot={leftSlot ?? indicator}
      onSelect={() => {
        radio?.setValue(itemValue);
        onSelect?.();
      }}
      {...props}
    >
      {children}
    </MenuItemBase>
  );
}

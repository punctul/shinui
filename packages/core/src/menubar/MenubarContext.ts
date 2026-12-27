import type { RovingRegistry } from "@punctul/primitives/a11y";
import type { ShinDensity } from "@punctul/tokens";
import { createContext, use } from "react";

export interface MenubarBarContextValue {
  /** Horizontal roving-focus registry shared by the top-level triggers. */
  roving: RovingRegistry;
  density?: ShinDensity | undefined;
  /** Registers a menu and its open setter in DOM order; returns its index. */
  registerMenu: (id: string, setOpen: (open: boolean) => void) => number;
  unregisterMenu: (id: string) => void;
  /** Closes the menu `fromId` and opens the adjacent menu (delta ±1, wrapping). */
  openAdjacent: (fromId: string, delta: number) => void;
  /** Closes every menu except `exceptId` so only one menubar menu is open at a time. */
  closeOthers: (exceptId: string) => void;
  /** Tracks whether each registered menu is open for hover-to-switch behavior. */
  notifyMenuOpen: (id: string, open: boolean) => void;
  /** Tracks whether a menu trigger is disabled so arrow navigation skips it. */
  setMenuDisabled: (id: string, disabled: boolean) => void;
  /** Records the roving item id of a menu's trigger so adjacent switching can focus it. */
  setMenuTriggerId: (menuId: string, triggerId: string) => void;
  /** Switches to `targetId` on pointer hover when another menu in the bar is open. */
  openOnHover: (targetId: string) => void;
}

export interface MenubarMenuContextValue {
  id: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const MenubarContext = createContext<MenubarBarContextValue | null>(null);
export const MenubarMenuContext = createContext<MenubarMenuContextValue | null>(null);

export function useMenubarContext(): MenubarBarContextValue {
  const context = use(MenubarContext);
  if (!context) {
    throw new Error("ShinUI: Menubar components must be used within <Menubar>");
  }
  return context;
}

export function useMenubarMenuContext(): MenubarMenuContextValue {
  const context = use(MenubarMenuContext);
  if (!context) {
    throw new Error("ShinUI: Menubar menu components must be used within <MenubarMenu>");
  }
  return context;
}

import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode, RefObject } from "react";

export type CommandDensity = ShinDensity;

export interface CommandContextValue {
  query: string;
  setQuery: (query: string) => void;
  activeIndex: number;
  setActiveIndex: (index: number | ((prev: number) => number)) => void;
  density: CommandDensity;
  registerItem: (
    id: string,
    text: string,
    keywords?: string[],
    disabled?: boolean,
    onSelect?: () => void,
    node?: HTMLElement | null,
  ) => () => void;
  filteredItemIds: Set<string>;
  orderedItemIds: string[];
  /** Id → position within `orderedItemIds` (O(1) lookup). */
  orderedIndexMap: Map<string, number>;
  /** Currently selected value (controlled or uncontrolled). */
  selectedValue: string | undefined;
  selectItem: (id: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  listId: string;
  lastPointerRef?: RefObject<{ x: number; y: number } | null> | undefined;
}

export interface CommandProps extends ComponentProps<"div"> {
  density?: CommandDensity;
  filter?: (text: string, search: string, keywords?: string[]) => boolean;
  value?: string | undefined;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
}

export interface CommandDialogProps extends CommandProps {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: (open: boolean) => void;
  /** Global shortcut that toggles the palette. Set `false` when a parent owns the shortcut. */
  hotkey?: string | false;
  closeOnSelect?: boolean;
}

export interface CommandInputProps extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  placeholder?: string;
  onValueChange?: (search: string) => void;
}

export interface CommandListProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface CommandEmptyProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface CommandGroupProps extends ComponentProps<"div"> {
  heading?: ReactNode;
  children?: ReactNode;
}

export interface CommandItemProps extends ComponentProps<"div"> {
  value?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
}

export interface CommandShortcutProps extends ComponentProps<"span"> {
  children?: ReactNode;
}

export interface CommandSeparatorProps extends ComponentProps<"hr"> {}

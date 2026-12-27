import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode, RefObject } from "react";

export type CommandDensity = ShinDensity;

export interface CommandContextValue {
  query: string;
  setQuery: (query: string) => void;
  activeIndex: number;
  setActiveIndex: (index: number | ((prev: number) => number)) => void;
  /** Incremented on keyboard navigation so mount/hover never auto-scrolls the list. */
  keyboardNavVersion: number;
  density: CommandDensity;
  registerItem: (
    id: string,
    text: string,
    keywords?: string[],
    disabled?: boolean,
    onSelect?: () => void,
    node?: HTMLElement | null,
  ) => () => void;
  /** Attach an item's DOM node once it mounts, without re-registering the item. */
  registerNode: (id: string, node: HTMLElement | null) => void;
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
  /** Flattened rows for data-driven mode (`items` / `onSearch`); null in compound mode. */
  dataRows: readonly CommandDataRow[] | null;
  /** True while async search is pending or the consumer passes `loading`. */
  loading: boolean;
  loadingLabel?: ReactNode;
}

export interface CommandDataItem {
  /** Stable id used for selection and `aria-activedescendant`. */
  id: string;
  /** Plain-text label used for filtering and the selected value. */
  value: string;
  /** Custom row content; defaults to `value`. */
  label?: ReactNode;
  keywords?: string[];
  /** Optional section heading; consecutive items with the same group share one heading. */
  group?: string;
  disabled?: boolean;
  shortcut?: ReactNode;
  onSelect?: () => void;
}

export interface CommandDataRow {
  kind: "group" | "item";
  key: string;
  heading?: ReactNode;
  item?: CommandDataItem;
  /** Internal DOM id for item rows. */
  itemId?: string;
}

export interface CommandItemRenderContext {
  active: boolean;
  selected: boolean;
}

export interface CommandProps extends ComponentProps<"div"> {
  density?: CommandDensity;
  filter?: (text: string, search: string, keywords?: string[]) => boolean;
  value?: string | undefined;
  onValueChange?: (value: string) => void;
  /** Data-driven results. Replaces `CommandItem` children as the result source. */
  items?: readonly CommandDataItem[];
  /** Set `false` to skip client filtering (e.g. results are already filtered). */
  shouldFilter?: boolean;
  /** External loading flag; combined with pending `onSearch` calls. */
  loading?: boolean;
  /** Loading status label (default: "Loading..."). */
  loadingLabel?: ReactNode;
  /**
   * Async/sync result source called with the debounced query. When set, its
   * results are the data source and client filtering defaults to `false`.
   */
  onSearch?: (query: string) => readonly CommandDataItem[] | Promise<readonly CommandDataItem[]>;
  /** Debounce delay for `onSearch` in milliseconds (default: 150). */
  searchDebounce?: number;
  children?: ReactNode;
}

export interface CommandDialogProps extends CommandProps {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: (open: boolean) => void;
  /** Global shortcut that toggles the palette. Set `false` when a parent owns the shortcut. */
  hotkey?: string | false;
  closeOnSelect?: boolean;
  /** Called after the closing transition settles and the exit state finishes. */
  onExitComplete?: (() => void) | undefined;
}

export interface CommandInputProps extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  placeholder?: string;
  onValueChange?: (search: string) => void;
  /** Accessible label for the clear-query button (default: "Clear search query"). */
  clearLabel?: string;
}

export interface CommandListProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Virtualize data-driven rows with a fixed row height. Requires `Command.items` or `onSearch`. */
  virtualized?: boolean;
  /** Fixed row height in pixels when virtualized (default: 36). */
  itemHeight?: number;
  /** Custom content for data-driven item rows (group headings stay component-owned). */
  renderItem?: (item: CommandDataItem, context: CommandItemRenderContext) => ReactNode;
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

import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode, PointerEvent as ReactPointerEvent } from "react";

export type TreeDropPosition = "before" | "after" | "inside";

export interface TreeMoveEvent {
  dragIds: string[];
  targetId: string;
  position: TreeDropPosition;
}

export interface TreeDragHandleProps {
  "data-tree-drag-handle": "";
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
}

export interface TreeNode<TData = unknown> {
  /** Unique key across the whole tree. */
  key: string;
  /** Visible row content. */
  label: ReactNode;
  /** Nested child nodes. */
  children?: TreeNode<TData>[];
  /**
   * Marks a node as expandable before its children are known (lazy loading).
   * Defaults to `children?.length > 0`. Explicit `false` keeps a node a leaf
   * even when `loadChildren` is provided.
   */
  hasChildren?: boolean;
  /** Disabled nodes cannot be selected or expanded. */
  disabled?: boolean;
  /** Optional payload attached to the node. */
  data?: TData;
  /** Optional custom toggle icon for this specific node. */
  toggleIcon?: ReactNode | ((context: TreeToggleIconContext<TData>) => ReactNode);
  /** Whether this node's toggle icon rotates when expanded (defaults to TreeView's rotateToggleIcon). */
  rotateToggleIcon?: boolean;
}

export type TreeSelectionMode = "none" | "single" | "multiple";

export interface TreeItemContext {
  level: number;
  expanded: boolean;
  selected: boolean;
  hasChildren: boolean;
  /** True while this row is part of the active drag set. */
  dragging: boolean;
  /** Drop edge/target highlight for the row currently under the pointer. */
  dropPosition: TreeDropPosition | null;
  /** Spread onto a drag handle inside `renderItem` (touch-safe drag affordance). */
  dragHandleProps: TreeDragHandleProps | undefined;
}

export interface TreeToggleIconContext<TData = unknown> {
  expanded: boolean;
  selected: boolean;
  node: TreeNode<TData>;
  level: number;
}

export interface TreeViewProps<TData = unknown> extends Omit<ComponentProps<"div">, "children"> {
  /** Root nodes (nested `children` define the hierarchy). */
  items: TreeNode<TData>[];
  /** Controlled expanded node keys. */
  expandedKeys?: Set<string>;
  /** Default expanded node keys for uncontrolled mode. */
  defaultExpandedKeys?: Set<string>;
  /** Callback fired when the expanded keys change. */
  onExpandedChange?: (keys: Set<string>) => void;
  /** Controlled selected node keys. */
  selectedKeys?: Set<string>;
  /** Default selected node keys for uncontrolled mode. */
  defaultSelectedKeys?: Set<string>;
  /** Callback fired when the selected keys change. */
  onSelectedChange?: (keys: Set<string>) => void;
  /** Selection behaviour (default: "none"). */
  selectionMode?: TreeSelectionMode;
  /** Replaces the default label rendering. */
  renderItem?: (node: TreeNode<TData>, context: TreeItemContext) => ReactNode;
  /**
   * Loads children on first expansion of a lazy node. Called once per node
   * while unloaded; nodes with non-empty `children` never trigger it.
   */
  loadChildren?: (node: TreeNode<TData>) => Promise<readonly TreeNode<TData>[]>;
  /** Status row text while lazy children load (default: "Loading…"). */
  loadingLabel?: string;
  /** Status row text when lazy loading fails (default: "Failed to load"). */
  errorLabel?: string;
  /** Retry button label in the error row (default: "Retry"). */
  retryLabel?: string;
  /** Called when `loadChildren` rejects for a node. */
  onLoadError?: (node: TreeNode<TData>, error: unknown) => void;
  /**
   * Opt-in drag-reorder/reparent. The component only emits the drop; the
   * consumer owns the data change. Mouse rows and `dragHandleProps` (touch)
   * drag via pointer, with Mod+Arrow keyboard equivalents.
   */
  onMove?: (event: TreeMoveEvent) => void;
  /** Custom toggle icon or render function for expandable nodes. */
  toggleIcon?: ReactNode | ((context: TreeToggleIconContext<TData>) => ReactNode);
  /** Replaces the default toggle/chevron icon. */
  renderToggleIcon?: (context: TreeToggleIconContext<TData>) => ReactNode;
  /** Whether the toggle icon rotates when expanded (default: true). */
  rotateToggleIcon?: boolean;
  /** Density scale for row heights and list typography (default: inherited/compact 32px rows). */
  density?: ShinDensity | undefined;
  /** Virtualize long trees with a fixed row height. */
  virtualized?: boolean;
  /** Row height in pixels for virtualized mode (default: density-derived, 32 compact). */
  rowHeight?: number;
  /** Scroll container height for virtualized mode (default: 320). */
  virtualHeight?: number | string;
  /**
   * Apply `content-visibility: auto` to rows so off-screen rows in a large,
   * non-virtualized tree skip layout/paint. Opt-in because a wrong
   * `contain-intrinsic-size` can cause scrollbar jumps.
   */
  contentVisibility?: boolean;
}

export type TreeLoadStatus = "loading" | "error";

export interface FlatTreeNode<TData = unknown> {
  node: TreeNode<TData>;
  key: string;
  level: number;
  parentKey: string | null;
  index: number;
  setSize: number;
  posInSet: number;
  hasChildren: boolean;
  expanded: boolean;
  disabled: boolean;
}

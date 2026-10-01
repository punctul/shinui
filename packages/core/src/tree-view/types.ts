import type { ComponentProps, ReactNode } from "react";

export interface TreeNode<TData = unknown> {
  /** Unique key across the whole tree. */
  key: string;
  /** Visible row content. */
  label: ReactNode;
  /** Nested child nodes. */
  children?: TreeNode<TData>[];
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
  /** Custom toggle icon or render function for expandable nodes. */
  toggleIcon?: ReactNode | ((context: TreeToggleIconContext<TData>) => ReactNode);
  /** Replaces the default toggle/chevron icon. */
  renderToggleIcon?: (context: TreeToggleIconContext<TData>) => ReactNode;
  /** Whether the toggle icon rotates when expanded (default: true). */
  rotateToggleIcon?: boolean;
  /** Virtualize long trees with a fixed row height. */
  virtualized?: boolean;
  /** Row height in pixels for virtualized mode (default: 32). */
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

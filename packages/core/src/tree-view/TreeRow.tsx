"use client";

import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
} from "react";
import type {
  FlatTreeNode,
  TreeDragHandleProps,
  TreeDropPosition,
  TreeLoadStatus,
  TreeNode,
  TreeSelectionMode,
  TreeToggleIconContext,
  TreeViewProps,
} from "./types";

function getRowPositionStyle(
  level: number,
  start: number | undefined,
  size: number | undefined,
): CSSProperties {
  const style = {
    paddingInlineStart: `calc(${level - 1} * var(--shin-tree-indent, 1rem))`,
    "--shin-tree-level": level,
  } as CSSProperties;
  if (start !== undefined) {
    style.position = "absolute";
    style.top = 0;
    style.left = 0;
    style.width = "100%";
    style.height = `${size ?? 0}px`;
    style.transform = `translate3d(0, ${start}px, 0)`;
  }
  return style;
}

export interface TreeViewChevronProps extends ComponentProps<"svg"> {}

/**
 * Default expand/collapse SVG chevron icon for TreeView.
 */
export function TreeViewChevron({ className, ...props }: TreeViewChevronProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shin-tree-view-chevron", className)}
      aria-hidden="true"
      {...props}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export interface TreeRowProps<TData> {
  row: FlatTreeNode<TData>;
  selected: boolean;
  focused: boolean;
  loading?: boolean | undefined;
  selectionMode: TreeSelectionMode;
  rotateToggleIcon: boolean;
  dragging: boolean;
  dropPosition: TreeDropPosition | null;
  dragEnabled: boolean;
  /** Absolute offset for virtualized rows; omitted in the non-virtualized list. */
  start?: number | undefined;
  size?: number | undefined;
  renderItem?: TreeViewProps<TData>["renderItem"];
  toggleIcon?: TreeViewProps<TData>["toggleIcon"];
  renderToggleIcon?: TreeViewProps<TData>["renderToggleIcon"];
  registerRef: (index: number, node: HTMLDivElement | null) => void;
  onToggle: (key: string, expanded: boolean) => void;
  onSelect: (row: FlatTreeNode<TData>) => void;
  onRowFocus: (index: number) => void;
  onRowKeyDown: (event: KeyboardEvent<HTMLDivElement>, row: FlatTreeNode<TData>) => void;
  onRowPointerDown: (event: ReactPointerEvent<HTMLDivElement>, row: FlatTreeNode<TData>) => void;
  onDragHandlePointerDown: (
    event: ReactPointerEvent<HTMLElement>,
    row: FlatTreeNode<TData>,
  ) => void;
  isClickSuppressed: () => boolean;
}

/**
 * A single tree row. Memoized so that changing focus or selection only
 * re-renders the rows whose `focused`/`selected` flags actually changed, instead
 * of the entire tree.
 */
function TreeRowInner<TData>({
  row,
  selected,
  focused,
  loading,
  selectionMode,
  rotateToggleIcon,
  dragging,
  dropPosition,
  dragEnabled,
  start,
  size,
  renderItem,
  toggleIcon,
  renderToggleIcon,
  registerRef,
  onToggle,
  onSelect,
  onRowFocus,
  onRowKeyDown,
  onRowPointerDown,
  onDragHandlePointerDown,
  isClickSuppressed,
}: TreeRowProps<TData>) {
  const selectable = selectionMode !== "none";
  const nodeRef = useCallback(
    (node: HTMLDivElement | null) => registerRef(row.index, node),
    [registerRef, row.index],
  );

  const shouldRotate = row.node.rotateToggleIcon ?? rotateToggleIcon;

  let toggleContent: ReactNode;
  if (row.node.toggleIcon) {
    const iconContext: TreeToggleIconContext<TData> = {
      expanded: row.expanded,
      selected,
      node: row.node,
      level: row.level,
    };
    toggleContent =
      typeof row.node.toggleIcon === "function"
        ? row.node.toggleIcon(iconContext)
        : row.node.toggleIcon;
  } else if (renderToggleIcon || toggleIcon) {
    const iconContext: TreeToggleIconContext<TData> = {
      expanded: row.expanded,
      selected,
      node: row.node,
      level: row.level,
    };
    if (renderToggleIcon) {
      toggleContent = renderToggleIcon(iconContext);
    } else if (typeof toggleIcon === "function") {
      toggleContent = toggleIcon(iconContext);
    } else {
      toggleContent = toggleIcon;
    }
  } else {
    toggleContent = <TreeViewChevron />;
  }

  const style = getRowPositionStyle(row.level, start, size);

  const dragHandleProps: TreeDragHandleProps | undefined = dragEnabled
    ? {
        "data-tree-drag-handle": "",
        onPointerDown: (event) => onDragHandlePointerDown(event, row),
      }
    : undefined;

  return (
    <div
      ref={nodeRef}
      role="treeitem"
      aria-level={row.level}
      aria-setsize={row.setSize}
      aria-posinset={row.posInSet}
      aria-expanded={row.hasChildren ? row.expanded : undefined}
      aria-selected={selectable ? selected : undefined}
      aria-disabled={row.disabled || undefined}
      aria-busy={loading || undefined}
      data-tree-key={row.key}
      data-nested={row.level > 1 ? "true" : undefined}
      data-state={row.hasChildren ? (row.expanded ? "expanded" : "collapsed") : undefined}
      data-selected={selected ? "true" : undefined}
      data-disabled={row.disabled ? "true" : undefined}
      data-dragging={dragging ? "true" : undefined}
      data-drop-position={dropPosition ?? undefined}
      tabIndex={focused ? 0 : -1}
      className="shin-tree-view-item"
      style={style}
      onClick={(event) => {
        if (isClickSuppressed()) return;
        const target = event.target;
        if (
          target !== event.currentTarget &&
          target instanceof Element &&
          target.closest(
            "button, a, input, select, textarea, [role='button'], [role='checkbox'], [role='switch']",
          )
        ) {
          return;
        }
        onRowFocus(row.index);
        onSelect(row);
      }}
      onFocus={() => onRowFocus(row.index)}
      onKeyDown={(event) => onRowKeyDown(event, row)}
      onPointerDown={(event) => onRowPointerDown(event, row)}
    >
      {row.hasChildren ? (
        <button
          type="button"
          tabIndex={-1}
          className="shin-tree-view-toggle shin-touch-target"
          aria-label={
            row.expanded
              ? `Collapse ${typeof row.node.label === "string" ? row.node.label : row.key}`
              : `Expand ${typeof row.node.label === "string" ? row.node.label : row.key}`
          }
          onClick={(event) => {
            event.stopPropagation();
            if (!row.disabled) {
              onToggle(row.key, !row.expanded);
            }
          }}
        >
          <span
            className="shin-tree-view-toggle-icon"
            data-expanded={row.expanded ? "true" : undefined}
            data-rotate={shouldRotate ? undefined : "false"}
            aria-hidden="true"
          >
            {toggleContent}
          </span>
        </button>
      ) : (
        <span className="shin-tree-view-spacer" aria-hidden="true" />
      )}

      <span className="shin-tree-view-label">
        {renderItem
          ? renderItem(row.node, {
              level: row.level,
              expanded: row.expanded,
              selected,
              hasChildren: row.hasChildren,
              dragging,
              dropPosition,
              dragHandleProps,
            })
          : row.node.label}
      </span>
    </div>
  );
}

/**
 * Memo comparison keeps rows stable while their own data/selection/focus/
 * position is unchanged. Compares `selectionMode` (not just boolean
 * `selectable`) so toggling between single and multiple never leaves stale
 * click/keyboard handlers.
 */
export const TreeRow = memo(
  TreeRowInner,
  (prev, next) =>
    prev.row === next.row &&
    prev.selected === next.selected &&
    prev.focused === next.focused &&
    prev.loading === next.loading &&
    prev.selectionMode === next.selectionMode &&
    prev.rotateToggleIcon === next.rotateToggleIcon &&
    prev.dragging === next.dragging &&
    prev.dropPosition === next.dropPosition &&
    prev.dragEnabled === next.dragEnabled &&
    prev.start === next.start &&
    prev.size === next.size &&
    prev.renderItem === next.renderItem &&
    prev.toggleIcon === next.toggleIcon &&
    prev.renderToggleIcon === next.renderToggleIcon,
) as typeof TreeRowInner;

export interface TreeStateRowProps<TData> {
  node: TreeNode<TData>;
  level: number;
  status: TreeLoadStatus;
  loadingLabel: string;
  errorLabel: string;
  retryLabel: string;
  start?: number | undefined;
  size?: number | undefined;
  onRetry: (node: TreeNode<TData>) => void;
}

/**
 * Non-treeitem status row shown beneath an expanded lazy node while its
 * children load or after a failed load.
 */
export function TreeStateRow<TData>({
  node,
  level,
  status,
  loadingLabel,
  errorLabel,
  retryLabel,
  start,
  size,
  onRetry,
}: TreeStateRowProps<TData>) {
  const style = getRowPositionStyle(level, start, size);

  if (status === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="shin-tree-view-state"
        data-state="loading"
        style={style}
      >
        <span className="shin-tree-view-spinner" aria-hidden="true" />
        <span className="shin-tree-view-state-text">{loadingLabel}</span>
      </div>
    );
  }

  return (
    <div role="alert" className="shin-tree-view-state" data-state="error" style={style}>
      <span className="shin-tree-view-state-text">{errorLabel}</span>
      <button
        type="button"
        className="shin-tree-view-retry"
        onClick={() => {
          onRetry(node);
        }}
      >
        {retryLabel}
      </button>
    </div>
  );
}

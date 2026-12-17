"use client";

import { getRovingKeyMove } from "@punctul/primitives/a11y";
import { useVirtualList } from "@punctul/primitives/performance";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { getNodeText } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FlatTreeNode, TreeToggleIconContext, TreeViewProps } from "./types";
import { flattenTree } from "./use-tree-flatten";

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

interface TreeRowProps<TData> {
  row: FlatTreeNode<TData>;
  selected: boolean;
  focused: boolean;
  selectable: boolean;
  rotateToggleIcon: boolean;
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
  selectable,
  rotateToggleIcon,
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
}: TreeRowProps<TData>) {
  const nodeRef = useCallback(
    (node: HTMLDivElement | null) => registerRef(row.index, node),
    [registerRef, row.index],
  );

  // Read the (potentially unstable) render props from refs so a fresh inline
  // `renderItem`/`toggleIcon` cannot defeat the row memoization.
  const renderItemRef = useRef(renderItem);
  renderItemRef.current = renderItem;
  const toggleIconRef = useRef(toggleIcon);
  toggleIconRef.current = toggleIcon;
  const renderToggleIconRef = useRef(renderToggleIcon);
  renderToggleIconRef.current = renderToggleIcon;

  const shouldRotate = row.node.rotateToggleIcon ?? rotateToggleIcon;
  const renderItemFn = renderItemRef.current;
  const toggleIconValue = toggleIconRef.current;
  const renderToggleIconFn = renderToggleIconRef.current;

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
  } else if (renderToggleIconFn || toggleIconValue) {
    const iconContext: TreeToggleIconContext<TData> = {
      expanded: row.expanded,
      selected,
      node: row.node,
      level: row.level,
    };
    if (renderToggleIconFn) {
      toggleContent = renderToggleIconFn(iconContext);
    } else if (typeof toggleIconValue === "function") {
      toggleContent = toggleIconValue(iconContext);
    } else {
      toggleContent = toggleIconValue;
    }
  } else {
    toggleContent = <TreeViewChevron />;
  }

  const style = {
    paddingInlineStart: `calc(${row.level - 1} * var(--shin-tree-indent, 1rem))`,
    "--shin-tree-level": row.level,
  } as CSSProperties;
  if (start !== undefined) {
    style.position = "absolute";
    style.top = 0;
    style.left = 0;
    style.width = "100%";
    style.height = `${size ?? 0}px`;
    style.transform = `translate3d(0, ${start}px, 0)`;
  }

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
      data-nested={row.level > 1 ? "true" : undefined}
      data-state={row.hasChildren ? (row.expanded ? "expanded" : "collapsed") : undefined}
      data-selected={selected ? "true" : undefined}
      data-disabled={row.disabled ? "true" : undefined}
      tabIndex={focused ? 0 : -1}
      className="shin-tree-view-item"
      style={style}
      onClick={() => {
        onRowFocus(row.index);
        onSelect(row);
      }}
      onFocus={() => onRowFocus(row.index)}
      onKeyDown={(event) => onRowKeyDown(event, row)}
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
        {renderItemFn
          ? renderItemFn(row.node, {
              level: row.level,
              expanded: row.expanded,
              selected,
              hasChildren: row.hasChildren,
            })
          : row.node.label}
      </span>
    </div>
  );
}

/**
 * Memo comparison keeps rows stable while their own data/selection/focus/
 * position is unchanged. Render-prop identities are compared so a parent state
 * change that supplies a new renderer cannot leave stale row content; use
 * `useCallback` for those renderers when row-level memoization matters.
 */
const TreeRow = memo(
  TreeRowInner,
  (prev, next) =>
    prev.row === next.row &&
    prev.selected === next.selected &&
    prev.focused === next.focused &&
    prev.selectable === next.selectable &&
    prev.rotateToggleIcon === next.rotateToggleIcon &&
    prev.start === next.start &&
    prev.size === next.size &&
    prev.renderItem === next.renderItem &&
    prev.toggleIcon === next.toggleIcon &&
    prev.renderToggleIcon === next.renderToggleIcon,
) as typeof TreeRowInner;

/**
 * ShinUI TreeView.
 * WAI-ARIA treeview with roving tabindex, hierarchical keyboard navigation and
 * optional row virtualization for large datasets.
 */
export function TreeView<TData = unknown>({
  items,
  expandedKeys: controlledExpandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  selectedKeys: controlledSelectedKeys,
  defaultSelectedKeys,
  onSelectedChange,
  selectionMode = "none",
  renderItem,
  toggleIcon,
  renderToggleIcon,
  rotateToggleIcon = true,
  virtualized = false,
  rowHeight: rowHeightProp,
  virtualHeight = 320,
  contentVisibility = false,
  className,
  style,
  ...props
}: TreeViewProps<TData>) {
  const isCoarsePointer = useMediaQuery("(pointer: coarse)");
  const rowHeight = rowHeightProp ?? (isCoarsePointer ? 44 : 32);
  const [expandedKeys, setExpandedKeys] = useControllableState<Set<string>>({
    value: controlledExpandedKeys,
    defaultValue: defaultExpandedKeys ?? new Set(),
    onChange: onExpandedChange,
  });

  const [selectedKeys, setSelectedKeys] = useControllableState<Set<string>>({
    value: controlledSelectedKeys,
    defaultValue: defaultSelectedKeys ?? new Set(),
    onChange: onSelectedChange,
  });

  const rows = useMemo(() => flattenTree(items, expandedKeys), [items, expandedKeys]);
  const indexByKey = useMemo(
    () => new Map(rows.map((row) => [row.key, row.index] as const)),
    [rows],
  );

  // Track newly expanded node keys so CSS Grid `0fr -> 1fr` animates freshly
  // opened branches in non-virtualized mode without flashing default-expanded rows.
  const [expandAnim, setExpandAnim] = useState<{ prev: Set<string>; added: Set<string> }>(() => ({
    prev: expandedKeys,
    added: new Set(),
  }));
  if (expandedKeys !== expandAnim.prev) {
    const added = new Set<string>();
    for (const key of expandedKeys) {
      if (!expandAnim.prev.has(key)) added.add(key);
    }
    setExpandAnim({ prev: expandedKeys, added });
  }

  const [focusedKey, setFocusedKey] = useState<string | null>(() => rows[0]?.key ?? null);
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<number | null>(null);

  // Track the focused row by key, not index: collapsing an ancestor shifts every
  // following index and would otherwise move focus to an unrelated row.
  const effectiveFocusedKey =
    focusedKey && indexByKey.has(focusedKey) ? focusedKey : (rows[0]?.key ?? null);
  const focusedIndex =
    effectiveFocusedKey === null ? -1 : (indexByKey.get(effectiveFocusedKey) ?? -1);

  useEffect(() => {
    if (effectiveFocusedKey !== focusedKey) {
      setFocusedKey(effectiveFocusedKey);
    }
  }, [effectiveFocusedKey, focusedKey]);

  const focusRow = useCallback(
    (index: number) => {
      const clamped = clamp(index, 0, Math.max(0, rows.length - 1));
      setFocusedKey(rows[clamped]?.key ?? null);
      // Focus immediately when the row is mounted; otherwise defer until the
      // virtualizer has scrolled the row into the rendered window.
      const node = itemRefs.current.get(clamped);
      if (node) {
        pendingFocusRef.current = null;
        node.focus();
      } else {
        pendingFocusRef.current = clamped;
      }
    },
    [rows],
  );

  const setNodeExpanded = useCallback(
    (key: string, expanded: boolean) => {
      setExpandedKeys((prev) => {
        const next = new Set(prev);
        if (expanded) {
          next.add(key);
        } else {
          next.delete(key);
        }
        return next;
      });
    },
    [setExpandedKeys],
  );

  const selectRow = useCallback(
    (row: FlatTreeNode<TData>) => {
      if (row.disabled) return;
      if (selectionMode === "none") {
        if (row.hasChildren) {
          setNodeExpanded(row.key, !row.expanded);
        }
        return;
      }
      setSelectedKeys((prev) => {
        if (selectionMode === "single") {
          return new Set([row.key]);
        }
        const next = new Set(prev);
        if (next.has(row.key)) {
          next.delete(row.key);
        } else {
          next.add(row.key);
        }
        return next;
      });
    },
    [selectionMode, setNodeExpanded, setSelectedKeys],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, row: FlatTreeNode<TData>) => {
      const move = getRovingKeyMove(event.key, { orientation: "vertical" });
      if (move) {
        event.preventDefault();
        if (move.type === "delta") {
          focusRow(row.index + move.delta);
        } else if (move.type === "home") {
          focusRow(0);
        } else {
          focusRow(rows.length - 1);
        }
        return;
      }

      const isRtl =
        typeof getComputedStyle === "function" &&
        getComputedStyle(event.currentTarget).direction === "rtl";
      const expandKey = isRtl ? KEYS.ArrowLeft : KEYS.ArrowRight;
      const collapseKey = isRtl ? KEYS.ArrowRight : KEYS.ArrowLeft;

      if (event.key === expandKey) {
        if (!row.disabled) {
          if (row.hasChildren && !row.expanded) {
            event.preventDefault();
            setNodeExpanded(row.key, true);
          } else if (row.hasChildren && row.expanded) {
            event.preventDefault();
            focusRow(row.index + 1);
          }
        }
        return;
      }

      if (event.key === collapseKey) {
        if (!row.disabled) {
          if (row.hasChildren && row.expanded) {
            event.preventDefault();
            setNodeExpanded(row.key, false);
          } else if (row.parentKey) {
            event.preventDefault();
            focusRow(indexByKey.get(row.parentKey) ?? row.index);
          }
        }
        return;
      }

      if (event.key === KEYS.Enter || event.key === KEYS.Space) {
        event.preventDefault();
        selectRow(row);
        return;
      }

      if (
        event.key.length === 1 &&
        event.key !== " " &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const needle = event.key.toLowerCase();
        for (let offset = 1; offset <= rows.length; offset++) {
          const candidate = rows[(row.index + offset) % rows.length];
          if (!candidate || candidate.disabled) continue;
          const labelText =
            typeof candidate.node.label === "string"
              ? candidate.node.label
              : getNodeText(candidate.node.label);
          if (labelText.trim().toLowerCase().startsWith(needle)) {
            event.preventDefault();
            focusRow(candidate.index);
            return;
          }
        }
      }
    },
    [focusRow, indexByKey, rows, selectRow, setNodeExpanded],
  );

  const registerRef = useCallback((index: number, node: HTMLDivElement | null) => {
    if (node) {
      itemRefs.current.set(index, node);
    } else {
      itemRefs.current.delete(index);
    }
  }, []);

  const handleRowFocus = useCallback(
    (index: number) => setFocusedKey(rows[index]?.key ?? null),
    [rows],
  );

  // Virtualization engine (idle when the container ref is not attached, or when
  // the list is not virtualized — avoids allocating prefix sums for large trees).
  const { virtualItems, totalSize, scrollToIndex } = useVirtualList({
    itemCount: virtualized ? rows.length : 0,
    itemHeight: rowHeight,
    containerRef,
    overscan: 6,
  });

  // Focus the pending row once mounted; in virtualized mode scroll the window
  // toward it first so keyboard navigation can leave the rendered range.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the virtual window changes so a newly mounted row can receive focus
  useEffect(() => {
    const index = pendingFocusRef.current;
    if (index === null) return;

    const node = itemRefs.current.get(index);
    if (node) {
      pendingFocusRef.current = null;
      node.focus();
    } else if (virtualized) {
      scrollToIndex(index, { align: "auto" });
    }
  }, [virtualItems, virtualized, scrollToIndex, focusedIndex]);

  const treeAttributes = {
    role: "tree" as const,
    "aria-multiselectable": selectionMode === "multiple" ? true : undefined,
  };

  if (virtualized) {
    return (
      <div
        ref={containerRef}
        {...treeAttributes}
        data-virtualized="true"
        className={cn("shin-tree-view", className)}
        style={{ height: virtualHeight, ...style }}
        {...props}
      >
        <div className="shin-tree-view-track" role="presentation" style={{ height: totalSize }}>
          {virtualItems.map((virtualItem) => {
            const row = rows[virtualItem.index];
            if (!row) return null;

            return (
              <TreeRow
                key={row.key}
                row={row}
                selected={selectedKeys.has(row.key)}
                focused={row.key === effectiveFocusedKey}
                selectable={selectionMode !== "none"}
                rotateToggleIcon={rotateToggleIcon}
                start={virtualItem.start}
                size={virtualItem.size}
                renderItem={renderItem}
                toggleIcon={toggleIcon}
                renderToggleIcon={renderToggleIcon}
                registerRef={registerRef}
                onToggle={setNodeExpanded}
                onSelect={selectRow}
                onRowFocus={handleRowFocus}
                onRowKeyDown={handleKeyDown}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      {...treeAttributes}
      data-content-visibility={contentVisibility ? "true" : undefined}
      className={cn("shin-tree-view", className)}
      style={{
        ["--shin-tree-row-height" as string]: `${rowHeight}px`,
        ...style,
      }}
      {...props}
    >
      {rows.map((row) => {
        const entering = row.parentKey !== null && expandAnim.added.has(row.parentKey);
        return (
          <div
            key={row.key}
            role="none"
            className="shin-tree-view-row"
            data-entering={entering ? "true" : undefined}
          >
            <div role="none" className="shin-tree-view-row-inner">
              <TreeRow
                row={row}
                selected={selectedKeys.has(row.key)}
                focused={row.key === effectiveFocusedKey}
                selectable={selectionMode !== "none"}
                rotateToggleIcon={rotateToggleIcon}
                renderItem={renderItem}
                toggleIcon={toggleIcon}
                renderToggleIcon={renderToggleIcon}
                registerRef={registerRef}
                onToggle={setNodeExpanded}
                onSelect={selectRow}
                onRowFocus={handleRowFocus}
                onRowKeyDown={handleKeyDown}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

TreeView.Chevron = TreeViewChevron;

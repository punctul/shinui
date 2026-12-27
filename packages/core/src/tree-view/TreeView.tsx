"use client";

import { useVirtualList } from "@punctul/primitives/performance";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TreeRow, TreeStateRow, TreeViewChevron, type TreeViewChevronProps } from "./TreeRow";
import type { FlatTreeNode, TreeLoadStatus, TreeNode, TreeViewProps } from "./types";
import { useTreeDnd } from "./use-tree-dnd";
import { flattenTree } from "./use-tree-flatten";
import { useTreeKeyboard } from "./use-tree-keyboard";
import { useTreeLazy } from "./use-tree-lazy";

export type { TreeViewChevronProps };
export { TreeViewChevron };

interface TreeStatusRenderRow<TData> {
  kind: "status";
  key: string;
  parentKey: string;
  node: TreeNode<TData>;
  level: number;
  status: TreeLoadStatus;
}

type TreeRenderRow<TData> = { kind: "node"; row: FlatTreeNode<TData> } | TreeStatusRenderRow<TData>;

function isLazyEligible<TData>(node: TreeNode<TData>): boolean {
  if (node.hasChildren === false) return false;
  if (node.children && node.children.length > 0) return false;
  return node.children === undefined || node.hasChildren === true;
}

/**
 * ShinUI TreeView.
 * WAI-ARIA treeview with roving tabindex, hierarchical keyboard navigation,
 * optional lazy child loading and optional row virtualization for large datasets.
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
  loadChildren,
  loadingLabel = "Loading…",
  errorLabel = "Failed to load",
  retryLabel = "Retry",
  onLoadError,
  onMove,
  toggleIcon,
  renderToggleIcon,
  rotateToggleIcon = true,
  density = "compact",
  virtualized = false,
  rowHeight: rowHeightProp,
  virtualHeight = 320,
  contentVisibility = false,
  className,
  style,
  ...props
}: TreeViewProps<TData>) {
  const isCoarsePointer = useMediaQuery("(pointer: coarse)");
  const densityRowHeight = density === "ultra" ? 24 : density === "default" ? 40 : 32;
  const rowHeight = rowHeightProp ?? (isCoarsePointer ? 44 : densityRowHeight);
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

  const { loadedChildren, statusByKey, ensureLoaded, retry } = useTreeLazy({
    items,
    loadChildren,
    onLoadError,
  });

  const effectiveChildren = useCallback(
    (node: TreeNode<TData>): readonly TreeNode<TData>[] | undefined => {
      if (node.children && node.children.length > 0) return node.children;
      return loadedChildren.get(node.key) ?? node.children;
    },
    [loadedChildren],
  );

  const isExpandable = useCallback(
    (node: TreeNode<TData>) => {
      const children = effectiveChildren(node);
      if (children && children.length > 0) return true;
      if (loadedChildren.has(node.key)) return false;
      if (node.hasChildren === false) return false;
      if (node.hasChildren === true) return true;
      return loadChildren !== undefined && node.children === undefined;
    },
    [effectiveChildren, loadedChildren, loadChildren],
  );

  const rows = useMemo(
    () =>
      flattenTree(items, expandedKeys, {
        getChildren: effectiveChildren,
        isExpandable,
      }),
    [items, expandedKeys, effectiveChildren, isExpandable],
  );

  const renderRows = useMemo(() => {
    if (statusByKey.size === 0) {
      return rows.map<TreeRenderRow<TData>>((row) => ({ kind: "node", row }));
    }
    const list: TreeRenderRow<TData>[] = [];
    for (const row of rows) {
      list.push({ kind: "node", row });
      if (!row.expanded || !row.hasChildren) continue;
      const status = statusByKey.get(row.key);
      if (!status) continue;
      const loaded = effectiveChildren(row.node);
      if (loaded && loaded.length > 0) continue;
      list.push({
        kind: "status",
        key: `status:${row.key}`,
        parentKey: row.key,
        node: row.node,
        level: row.level + 1,
        status,
      });
    }
    return list;
  }, [rows, statusByKey, effectiveChildren]);

  const indexByKey = useMemo(
    () => new Map(rows.map((row) => [row.key, row.index] as const)),
    [rows],
  );
  const renderIndexByNodeIndex = useMemo(() => {
    const map = new Map<number, number>();
    renderRows.forEach((entry, index) => {
      if (entry.kind === "node") map.set(entry.row.index, index);
    });
    return map;
  }, [renderRows]);
  const renderIndexRef = useRef(renderIndexByNodeIndex);
  renderIndexRef.current = renderIndexByNodeIndex;

  useEffect(() => {
    if (!loadChildren) return;
    for (const row of rows) {
      if (!row.expanded || !row.hasChildren) continue;
      if (!isLazyEligible(row.node)) continue;
      ensureLoaded(row.node);
    }
  }, [rows, loadChildren, ensureLoaded]);

  // Track newly expanded node keys so CSS Grid `0fr -> 1fr` animates freshly
  // opened branches in non-virtualized mode without flashing default-expanded rows.
  const [expandAnim, setExpandAnim] = useState<{ prev: Set<string>; added: Set<string> }>(() => ({
    prev: expandedKeys,
    added: new Set(),
  }));
  if (!virtualized && expandedKeys !== expandAnim.prev) {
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

  const rowByKey = useMemo(() => new Map(rows.map((row) => [row.key, row] as const)), [rows]);
  const rowByKeyRef = useRef(rowByKey);
  rowByKeyRef.current = rowByKey;
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const getChildrenRef = useRef(effectiveChildren);
  getChildrenRef.current = effectiveChildren;
  const selectedKeysRef = useRef(selectedKeys);
  selectedKeysRef.current = selectedKeys;
  const selectionModeRef = useRef(selectionMode);
  selectionModeRef.current = selectionMode;
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;
  const dragEnabled = onMove !== undefined;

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

  const { dragVisual, handleRowPointerDown, handleDragHandlePointerDown, isClickSuppressed } =
    useTreeDnd({
      dragEnabled,
      containerRef,
      rowsRef,
      rowByKeyRef,
      itemsRef,
      getChildrenRef,
      selectedKeysRef,
      selectionModeRef,
      onMoveRef,
    });

  const handleKeyDown = useTreeKeyboard({
    dragEnabled,
    rows,
    indexByKey,
    rowsRef,
    rowByKeyRef,
    itemsRef,
    getChildrenRef,
    selectedKeysRef,
    selectionModeRef,
    onMoveRef,
    focusRow,
    selectRow,
    setNodeExpanded,
    setExpandedKeys,
  });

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
    itemCount: virtualized ? renderRows.length : 0,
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
      scrollToIndex(renderIndexRef.current.get(index) ?? index, { align: "auto" });
    }
  }, [virtualItems, virtualized, scrollToIndex, focusedIndex, renderRows]);

  const treeAttributes = {
    role: "tree" as const,
    "aria-multiselectable": selectionMode === "multiple" ? true : undefined,
  };

  if (virtualized) {
    return (
      <div
        ref={containerRef}
        {...treeAttributes}
        data-density={density}
        data-virtualized="true"
        data-tree-dragging={dragVisual.active ? "true" : undefined}
        className={cn("shin-tree-view", className)}
        style={{
          ["--shin-tree-row-height" as string]: `${rowHeight}px`,
          height: virtualHeight,
          ...style,
        }}
        {...props}
      >
        <div className="shin-tree-view-track" role="presentation" style={{ height: totalSize }}>
          {virtualItems.map((virtualItem) => {
            const entry = renderRows[virtualItem.index];
            if (!entry) return null;

            if (entry.kind === "status") {
              return (
                <TreeStateRow
                  key={entry.key}
                  node={entry.node}
                  level={entry.level}
                  status={entry.status}
                  loadingLabel={loadingLabel}
                  errorLabel={errorLabel}
                  retryLabel={retryLabel}
                  start={virtualItem.start}
                  size={virtualItem.size}
                  onRetry={retry}
                />
              );
            }

            const { row } = entry;
            return (
              <TreeRow
                key={row.key}
                row={row}
                selected={selectedKeys.has(row.key)}
                focused={row.key === effectiveFocusedKey}
                loading={statusByKey.get(row.key) === "loading"}
                selectionMode={selectionMode}
                rotateToggleIcon={rotateToggleIcon}
                dragging={dragVisual.dragIds.has(row.key)}
                dropPosition={dragVisual.targetKey === row.key ? dragVisual.position : null}
                dragEnabled={dragEnabled}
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
                onRowPointerDown={handleRowPointerDown}
                onDragHandlePointerDown={handleDragHandlePointerDown}
                isClickSuppressed={isClickSuppressed}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      {...treeAttributes}
      data-density={density}
      data-content-visibility={contentVisibility ? "true" : undefined}
      data-tree-dragging={dragVisual.active ? "true" : undefined}
      className={cn("shin-tree-view", className)}
      style={{
        ["--shin-tree-row-height" as string]: `${rowHeight}px`,
        ...style,
      }}
      {...props}
    >
      {renderRows.map((entry) => {
        if (entry.kind === "status") {
          const entering = expandAnim.added.has(entry.parentKey);
          return (
            <div
              key={entry.key}
              role="none"
              className="shin-tree-view-row"
              data-entering={entering ? "true" : undefined}
            >
              <div role="none" className="shin-tree-view-row-inner">
                <TreeStateRow
                  node={entry.node}
                  level={entry.level}
                  status={entry.status}
                  loadingLabel={loadingLabel}
                  errorLabel={errorLabel}
                  retryLabel={retryLabel}
                  onRetry={retry}
                />
              </div>
            </div>
          );
        }

        const { row } = entry;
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
                loading={statusByKey.get(row.key) === "loading"}
                selectionMode={selectionMode}
                rotateToggleIcon={rotateToggleIcon}
                dragging={dragVisual.dragIds.has(row.key)}
                dropPosition={dragVisual.targetKey === row.key ? dragVisual.position : null}
                dragEnabled={dragEnabled}
                renderItem={renderItem}
                toggleIcon={toggleIcon}
                renderToggleIcon={renderToggleIcon}
                registerRef={registerRef}
                onToggle={setNodeExpanded}
                onSelect={selectRow}
                onRowFocus={handleRowFocus}
                onRowKeyDown={handleKeyDown}
                onRowPointerDown={handleRowPointerDown}
                onDragHandlePointerDown={handleDragHandlePointerDown}
                isClickSuppressed={isClickSuppressed}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

TreeView.Chevron = TreeViewChevron;

"use client";

import { KEYS } from "@punctul/shared/constants";
import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  FlatTreeNode,
  TreeDropPosition,
  TreeMoveEvent,
  TreeNode,
  TreeSelectionMode,
} from "./types";

const DRAG_THRESHOLD_PX = 5;
const AUTO_SCROLL_EDGE_PX = 28;
const AUTO_SCROLL_STEP_PX = 12;

export interface TreeDragVisual {
  active: boolean;
  dragIds: Set<string>;
  targetKey: string | null;
  position: TreeDropPosition | null;
}

const EMPTY_DRAG_VISUAL: TreeDragVisual = {
  active: false,
  dragIds: new Set<string>(),
  targetKey: null,
  position: null,
};

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  dragIds: string[];
  active: boolean;
  targetKey: string | null;
  position: TreeDropPosition | null;
  invalidTargets: Set<string>;
}

function collectSubtreeKeys<TData>(
  node: TreeNode<TData>,
  acc: Set<string>,
  seen: Set<string>,
  getChildren?: (node: TreeNode<TData>) => readonly TreeNode<TData>[] | undefined,
): void {
  if (seen.has(node.key)) return;
  seen.add(node.key);
  acc.add(node.key);
  const children = getChildren ? getChildren(node) : node.children;
  for (const child of children ?? []) {
    collectSubtreeKeys(child, acc, seen, getChildren);
  }
}

export function markSubtreeForKeys<TData>(
  nodes: readonly TreeNode<TData>[],
  keys: readonly string[],
  acc: Set<string>,
  getChildren?: (node: TreeNode<TData>) => readonly TreeNode<TData>[] | undefined,
): void {
  const pending = new Set(keys);
  const visited = new Set<string>();
  const seen = new Set<string>();
  const visit = (list: readonly TreeNode<TData>[]) => {
    for (const node of list) {
      if (visited.has(node.key)) continue;
      visited.add(node.key);
      if (pending.has(node.key)) {
        collectSubtreeKeys(node, acc, seen, getChildren);
      } else {
        const children = getChildren ? getChildren(node) : node.children;
        if (children && children.length > 0) {
          visit(children);
        }
      }
    }
  };
  visit(nodes);
}

function resolveDropPosition(rowEl: HTMLElement, clientY: number): TreeDropPosition {
  const rect = rowEl.getBoundingClientRect();
  if (rect.height <= 0) return "inside";
  const ratio = (clientY - rect.top) / rect.height;
  if (ratio < 0.25) return "before";
  if (ratio > 0.75) return "after";
  return "inside";
}

export function getTreeDragIds<TData>(
  rows: readonly FlatTreeNode<TData>[],
  selectedKeys: ReadonlySet<string>,
  selectionMode: TreeSelectionMode,
  rowKey: string,
): string[] {
  if (selectionMode === "multiple" && selectedKeys.has(rowKey)) {
    const ids = rows
      .filter((row) => selectedKeys.has(row.key) && !row.disabled)
      .map((row) => row.key);
    if (!ids.includes(rowKey)) ids.push(rowKey);
    return ids;
  }
  return [rowKey];
}

function closestTreeRow(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest<HTMLElement>('[role="treeitem"][data-tree-key]');
}

interface UseTreeDndOptions<TData> {
  dragEnabled: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  rowsRef: RefObject<readonly FlatTreeNode<TData>[]>;
  rowByKeyRef: RefObject<Map<string, FlatTreeNode<TData>>>;
  itemsRef: RefObject<readonly TreeNode<TData>[]>;
  getChildrenRef: RefObject<(node: TreeNode<TData>) => readonly TreeNode<TData>[] | undefined>;
  selectedKeysRef: RefObject<Set<string>>;
  selectionModeRef: RefObject<TreeSelectionMode>;
  onMoveRef: RefObject<((event: TreeMoveEvent) => void) | undefined>;
}

/**
 * Pointer-based drag-and-drop controller for TreeView with edge auto-scroll,
 * subtree cycle rejection, and click suppression after a drag commits.
 */
export function useTreeDnd<TData>({
  dragEnabled,
  containerRef,
  rowsRef,
  rowByKeyRef,
  itemsRef,
  getChildrenRef,
  selectedKeysRef,
  selectionModeRef,
  onMoveRef,
}: UseTreeDndOptions<TData>) {
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dragVisual, setDragVisual] = useState<TreeDragVisual>(EMPTY_DRAG_VISUAL);

  const beginDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>, rowKey: string) => {
      if (dragRef.current || !onMoveRef.current) return;
      const row = rowByKeyRef.current.get(rowKey);
      if (!row || row.disabled) return;
      const dragIds = getTreeDragIds(
        rowsRef.current,
        selectedKeysRef.current,
        selectionModeRef.current,
        rowKey,
      );
      const invalidTargets = new Set<string>(dragIds);
      markSubtreeForKeys(itemsRef.current, dragIds, invalidTargets, getChildrenRef.current);
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        dragIds,
        active: false,
        targetKey: null,
        position: null,
        invalidTargets,
      };
    },
    [getChildrenRef, itemsRef, onMoveRef, rowByKeyRef, rowsRef, selectedKeysRef, selectionModeRef],
  );

  const handleRowPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, row: FlatTreeNode<TData>) => {
      if (!dragEnabled || event.pointerType !== "mouse" || event.button !== 0) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          "button, a, input, select, textarea, [role='button'], [data-tree-drag-handle]",
        )
      ) {
        return;
      }
      beginDrag(event, row.key);
    },
    [dragEnabled, beginDrag],
  );

  const handleDragHandlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>, row: FlatTreeNode<TData>) => {
      if (!dragEnabled) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.stopPropagation();
      beginDrag(event, row.key);
    },
    [dragEnabled, beginDrag],
  );

  const isClickSuppressed = useCallback(() => {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  }, []);

  useEffect(() => {
    return () => {
      if (suppressTimerRef.current !== null) {
        clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!dragEnabled) return;
    let autoScrollFrame: number | null = null;
    const stopAutoScroll = () => {
      if (autoScrollFrame !== null) {
        cancelAnimationFrame(autoScrollFrame);
        autoScrollFrame = null;
      }
    };
    const clearTarget = () => {
      const drag = dragRef.current;
      if (!drag || (drag.targetKey === null && drag.position === null)) return;
      drag.targetKey = null;
      drag.position = null;
      setDragVisual({
        active: drag.active,
        dragIds: new Set(drag.dragIds),
        targetKey: null,
        position: null,
      });
    };
    const applyTarget = (rowEl: HTMLElement, clientY: number) => {
      const drag = dragRef.current;
      if (!drag?.active) return;
      const key = rowEl.dataset.treeKey ?? null;
      const position = resolveDropPosition(rowEl, clientY);
      const row = key ? rowByKeyRef.current.get(key) : undefined;
      const valid = !!key && !!row && !row.disabled && !drag.invalidTargets.has(key);
      const nextKey = valid ? key : null;
      const nextPosition = valid ? position : null;
      if (drag.targetKey !== nextKey || drag.position !== nextPosition) {
        drag.targetKey = nextKey;
        drag.position = nextPosition;
        setDragVisual({
          active: true,
          dragIds: new Set(drag.dragIds),
          targetKey: nextKey,
          position: nextPosition,
        });
      }
    };
    const inTree = (el: HTMLElement | null): HTMLElement | null =>
      el && containerRef.current?.contains(el) ? el : null;
    const rowFromPoint = (x: number, y: number): HTMLElement | null => {
      if (typeof document.elementFromPoint !== "function") return null;
      return inTree(closestTreeRow(document.elementFromPoint(x, y)));
    };
    const autoScrollTick = () => {
      autoScrollFrame = null;
      const drag = dragRef.current;
      const container = containerRef.current;
      if (!drag?.active || !container) return;
      const rect = container.getBoundingClientRect();
      if (rect.height <= 0) return;
      let delta = 0;
      if (drag.y < rect.top + AUTO_SCROLL_EDGE_PX) delta = -AUTO_SCROLL_STEP_PX;
      else if (drag.y > rect.bottom - AUTO_SCROLL_EDGE_PX) delta = AUTO_SCROLL_STEP_PX;
      if (delta === 0) return;
      const before = container.scrollTop;
      container.scrollTop = before + delta;
      if (container.scrollTop === before) return;
      const rowEl = rowFromPoint(drag.x, drag.y);
      if (rowEl) applyTarget(rowEl, drag.y);
      autoScrollFrame = requestAnimationFrame(autoScrollTick);
    };
    const ensureAutoScroll = () => {
      if (autoScrollFrame === null) autoScrollFrame = requestAnimationFrame(autoScrollTick);
    };
    const finishDrag = (commit: boolean) => {
      const drag = dragRef.current;
      dragRef.current = null;
      stopAutoScroll();
      if (!drag?.active) return;
      setDragVisual(EMPTY_DRAG_VISUAL);
      suppressClickRef.current = true;
      if (suppressTimerRef.current !== null) clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimerRef.current = null;
      }, 0);
      if (commit && drag.targetKey && drag.position) {
        onMoveRef.current?.({
          dragIds: drag.dragIds,
          targetId: drag.targetKey,
          position: drag.position,
        });
      }
    };
    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (!drag.active) {
        const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
        if (distance < DRAG_THRESHOLD_PX) return;
        drag.active = true;
        setDragVisual({
          active: true,
          dragIds: new Set(drag.dragIds),
          targetKey: null,
          position: null,
        });
        if (event.cancelable) event.preventDefault();
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
      // Touch pointers implicitly capture to the handle, so prefer the element
      // under the coordinates and fall back to the event target (tests/engines
      // without elementFromPoint).
      const rowEl =
        rowFromPoint(event.clientX, event.clientY) ?? inTree(closestTreeRow(event.target));
      if (rowEl) applyTarget(rowEl, event.clientY);
      else clearTarget();
      ensureAutoScroll();
    };
    const handlePointerUp = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      finishDrag(true);
    };
    const handlePointerCancel = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      finishDrag(false);
    };
    const handleDragKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === KEYS.Escape && dragRef.current) {
        event.preventDefault();
        finishDrag(false);
      }
    };
    const handleWindowBlur = () => {
      if (dragRef.current) finishDrag(false);
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);
    window.addEventListener("keydown", handleDragKeyDown);
    window.addEventListener("blur", handleWindowBlur);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
      window.removeEventListener("keydown", handleDragKeyDown);
      window.removeEventListener("blur", handleWindowBlur);
      stopAutoScroll();
      if (dragRef.current?.active) setDragVisual(EMPTY_DRAG_VISUAL);
      dragRef.current = null;
    };
  }, [containerRef, dragEnabled, onMoveRef, rowByKeyRef]);

  return {
    dragVisual,
    handleRowPointerDown,
    handleDragHandlePointerDown,
    isClickSuppressed,
  };
}

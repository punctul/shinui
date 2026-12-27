"use client";

import { getRovingKeyMove } from "@punctul/primitives/a11y";
import { KEYS } from "@punctul/shared/constants";
import { getNodeText, isRtlElement } from "@punctul/shared/dom";
import { type KeyboardEvent, type RefObject, useCallback } from "react";
import type { FlatTreeNode, TreeMoveEvent, TreeNode, TreeSelectionMode } from "./types";
import { getTreeDragIds, markSubtreeForKeys } from "./use-tree-dnd";

interface UseTreeKeyboardOptions<TData> {
  dragEnabled: boolean;
  rows: readonly FlatTreeNode<TData>[];
  indexByKey: Map<string, number>;
  rowsRef: RefObject<readonly FlatTreeNode<TData>[]>;
  rowByKeyRef: RefObject<Map<string, FlatTreeNode<TData>>>;
  itemsRef: RefObject<readonly TreeNode<TData>[]>;
  getChildrenRef: RefObject<(node: TreeNode<TData>) => readonly TreeNode<TData>[] | undefined>;
  selectedKeysRef: RefObject<Set<string>>;
  selectionModeRef: RefObject<TreeSelectionMode>;
  onMoveRef: RefObject<((event: TreeMoveEvent) => void) | undefined>;
  focusRow: (index: number) => void;
  selectRow: (row: FlatTreeNode<TData>) => void;
  setNodeExpanded: (key: string, expanded: boolean) => void;
  setExpandedKeys: (updater: (prev: Set<string>) => Set<string>) => void;
}

/**
 * Keyboard navigation handler for TreeView: roving vertical arrows, Home/End,
 * PageUp/PageDown, RTL-aware expand/collapse, `*` sibling batch expand,
 * single-character typeahead, and Ctrl/Cmd arrow reordering.
 */
export function useTreeKeyboard<TData>({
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
}: UseTreeKeyboardOptions<TData>) {
  return useCallback(
    (event: KeyboardEvent<HTMLDivElement>, row: FlatTreeNode<TData>) => {
      // Ignore keys originating from interactive children inside `renderItem`
      // (e.g. inline rename inputs, checkboxes, or row action buttons).
      if (event.target !== event.currentTarget) return;
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      const isRtl = isRtlElement(event.currentTarget);

      if (dragEnabled && onMoveRef.current && (event.metaKey || event.ctrlKey)) {
        const isArrow =
          event.key === KEYS.ArrowUp ||
          event.key === KEYS.ArrowDown ||
          event.key === KEYS.ArrowLeft ||
          event.key === KEYS.ArrowRight;
        if (isArrow) {
          event.preventDefault();
          if (row.disabled) return;
          const currentRows = rowsRef.current;
          const dragIds = getTreeDragIds(
            currentRows,
            selectedKeysRef.current,
            selectionModeRef.current,
            row.key,
          );
          const invalidTargets = new Set<string>(dragIds);
          markSubtreeForKeys(itemsRef.current, dragIds, invalidTargets, getChildrenRef.current);
          const validTarget = (key: string | undefined): FlatTreeNode<TData> | undefined => {
            if (!key) return undefined;
            const target = rowByKeyRef.current.get(key);
            if (!target || target.disabled || invalidTargets.has(key)) return undefined;
            return target;
          };
          const siblings = currentRows.filter((candidate) => candidate.parentKey === row.parentKey);
          const siblingIndex = siblings.findIndex((candidate) => candidate.key === row.key);
          const indent = event.key === (isRtl ? KEYS.ArrowLeft : KEYS.ArrowRight);
          const outdent = event.key === (isRtl ? KEYS.ArrowRight : KEYS.ArrowLeft);
          let moveEvent: TreeMoveEvent | null = null;

          if (event.key === KEYS.ArrowUp) {
            for (let index = siblingIndex - 1; index >= 0; index--) {
              const target = validTarget(siblings[index]?.key);
              if (target) {
                moveEvent = { dragIds, targetId: target.key, position: "before" };
                break;
              }
            }
          } else if (event.key === KEYS.ArrowDown) {
            for (let index = siblingIndex + 1; index < siblings.length; index++) {
              const target = validTarget(siblings[index]?.key);
              if (target) {
                moveEvent = { dragIds, targetId: target.key, position: "after" };
                break;
              }
            }
          } else if (indent) {
            for (let index = siblingIndex - 1; index >= 0; index--) {
              const target = validTarget(siblings[index]?.key);
              if (target) {
                moveEvent = { dragIds, targetId: target.key, position: "inside" };
                break;
              }
            }
          } else if (outdent && row.parentKey) {
            const target = validTarget(row.parentKey);
            if (target) {
              moveEvent = { dragIds, targetId: target.key, position: "after" };
            }
          }

          if (moveEvent) onMoveRef.current(moveEvent);
          return;
        }
      }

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

      if (event.key === KEYS.PageDown || event.key === KEYS.PageUp) {
        event.preventDefault();
        focusRow(row.index + (event.key === KEYS.PageDown ? 10 : -10));
        return;
      }

      if (event.key === "*") {
        event.preventDefault();
        const keysToExpand: string[] = [];
        for (const sibling of rows) {
          if (
            sibling.parentKey === row.parentKey &&
            sibling.hasChildren &&
            !sibling.expanded &&
            !sibling.disabled
          ) {
            keysToExpand.push(sibling.key);
          }
        }
        if (keysToExpand.length > 0) {
          setExpandedKeys((prev) => {
            const next = new Set(prev);
            for (const key of keysToExpand) next.add(key);
            return next;
          });
        }
        return;
      }

      const expandKey = isRtl ? KEYS.ArrowLeft : KEYS.ArrowRight;
      const collapseKey = isRtl ? KEYS.ArrowRight : KEYS.ArrowLeft;

      if (event.key === expandKey) {
        if (!row.disabled) {
          if (row.hasChildren && !row.expanded) {
            event.preventDefault();
            setNodeExpanded(row.key, true);
          } else if (row.hasChildren && row.expanded) {
            event.preventDefault();
            if (rows[row.index + 1]?.parentKey === row.key) {
              focusRow(row.index + 1);
            }
          }
        }
        return;
      }

      if (event.key === collapseKey) {
        if (!row.disabled && row.hasChildren && row.expanded) {
          event.preventDefault();
          setNodeExpanded(row.key, false);
        } else if (row.parentKey) {
          event.preventDefault();
          focusRow(indexByKey.get(row.parentKey) ?? row.index);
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
    [
      dragEnabled,
      focusRow,
      getChildrenRef,
      indexByKey,
      itemsRef,
      onMoveRef,
      rowByKeyRef,
      rows,
      rowsRef,
      selectedKeysRef,
      selectionModeRef,
      selectRow,
      setExpandedKeys,
      setNodeExpanded,
    ],
  );
}

"use client";

import { useControllableState } from "@punctul/primitives/state";
import { useCallback } from "react";

interface UseTableExpansionOptions<TData> {
  expandedKeys: Set<string | number> | undefined;
  defaultExpandedKeys: Set<string | number> | undefined;
  onExpandedChange: ((keys: Set<string | number>) => void) | undefined;
  getRowCanExpand: ((row: TData, index: number) => boolean) | undefined;
}

/** Row expansion state and helpers for `useDataTable`. */
export function useTableExpansion<TData>({
  expandedKeys: controlledExpandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  getRowCanExpand,
}: UseTableExpansionOptions<TData>) {
  const [expandedKeys, setExpandedKeys] = useControllableState<Set<string | number>>({
    value: controlledExpandedKeys,
    defaultValue: defaultExpandedKeys ?? new Set(),
    onChange: onExpandedChange,
  });

  const canExpand = useCallback(
    (row: TData, index: number) => (getRowCanExpand ? getRowCanExpand(row, index) : true),
    [getRowCanExpand],
  );

  const isExpanded = useCallback(
    (rowId: string | number) => expandedKeys.has(rowId),
    [expandedKeys],
  );

  const toggleRowExpanded = useCallback(
    (rowId: string | number) => {
      setExpandedKeys((prev) => {
        const next = new Set(prev);
        if (next.has(rowId)) {
          next.delete(rowId);
        } else {
          next.add(rowId);
        }
        return next;
      });
    },
    [setExpandedKeys],
  );

  return {
    expandedKeys,
    setExpandedKeys,
    isExpanded,
    toggleRowExpanded,
    getRowCanExpand: canExpand,
  };
}

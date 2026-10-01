"use client";

import { useControllableState } from "@punctul/primitives/state";
import { type ChangeEvent, useCallback, useMemo } from "react";
import type { SelectionMode } from "./table-types";

interface UseTableSelectionOptions<TData> {
  selectionMode: SelectionMode;
  selectedKeys: Set<string | number> | undefined;
  defaultSelectedKeys: Set<string | number> | undefined;
  onSelectionChange: ((keys: Set<string | number>) => void) | undefined;
  rows: readonly TData[];
  rowIndexBase: number;
  extractRowId: (row: TData, index: number) => string | number;
}

/**
 * Row selection state and handlers for `useDataTable`.
 * Selection is page-scoped: "select all" only covers the rows it receives.
 */
export function useTableSelection<TData>({
  selectionMode,
  selectedKeys: controlledSelectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  rows,
  rowIndexBase,
  extractRowId,
}: UseTableSelectionOptions<TData>) {
  const [selectedKeys, setSelectedKeys] = useControllableState<Set<string | number>>({
    value: controlledSelectedKeys,
    defaultValue: defaultSelectedKeys ?? new Set(),
    onChange: onSelectionChange,
  });

  const handleSelectRow = useCallback(
    (rowId: string | number) => {
      setSelectedKeys((prev) => {
        const next = new Set(prev);
        if (selectionMode === "single") {
          next.clear();
          next.add(rowId);
        } else {
          if (next.has(rowId)) {
            next.delete(rowId);
          } else {
            next.add(rowId);
          }
        }
        return next;
      });
    },
    [selectionMode, setSelectedKeys],
  );

  const handleSelectAll = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const checked = e.target.checked;
      setSelectedKeys((prev) => {
        const next = new Set(prev);
        for (let idx = 0; idx < rows.length; idx++) {
          const rowKey = extractRowId(rows[idx]!, idx + rowIndexBase);
          if (checked) {
            next.add(rowKey);
          } else {
            next.delete(rowKey);
          }
        }
        return next;
      });
    },
    [rows, extractRowId, rowIndexBase, setSelectedKeys],
  );

  const isSelected = useCallback(
    (rowId: string | number) => {
      return selectedKeys.has(rowId);
    },
    [selectedKeys],
  );

  const isAllSelected = useMemo(() => {
    // Fast negative: a full selection needs at least one key per row.
    if (selectedKeys.size < rows.length) return false;
    return (
      rows.length > 0 &&
      rows.every((row, idx) => selectedKeys.has(extractRowId(row, idx + rowIndexBase)))
    );
  }, [rows, selectedKeys, extractRowId, rowIndexBase]);

  const isSomeSelected = useMemo(() => {
    if (isAllSelected || selectedKeys.size === 0) return false;
    return rows.some((row, idx) => selectedKeys.has(extractRowId(row, idx + rowIndexBase)));
  }, [isAllSelected, rows, selectedKeys, extractRowId, rowIndexBase]);

  return {
    selectedKeys,
    setSelectedKeys,
    handleSelectRow,
    handleSelectAll,
    isSelected,
    isAllSelected,
    isSomeSelected,
  };
}

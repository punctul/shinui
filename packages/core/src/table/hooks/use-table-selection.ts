"use client";

import { useSelection } from "@punctul/primitives/state";
import { type ChangeEvent, useCallback, useMemo } from "react";
import type { SelectionMode } from "../table-types";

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
 * Row selection state and handlers for `useDataTable`, backed by the shared
 * `useSelection` hook. Selection is page-scoped: "select all" covers only the
 * rows it receives.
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
  const rowKeys = useMemo(
    () =>
      selectionMode === "none"
        ? undefined
        : rows.map((row, idx) => extractRowId(row, idx + rowIndexBase)),
    [selectionMode, rows, extractRowId, rowIndexBase],
  );

  const selection = useSelection<string | number>({
    mode: selectionMode === "single" ? "single" : "multiple",
    selected: controlledSelectedKeys,
    defaultSelected: defaultSelectedKeys,
    onSelectionChange,
    items: rowKeys,
  });

  const { toggleAll } = selection;
  const handleSelectAll = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      toggleAll(event.target.checked);
    },
    [toggleAll],
  );

  return {
    selectedKeys: selection.selected,
    setSelectedKeys: selection.setSelected,
    handleSelectRow: selection.toggle,
    handleSelectAll,
    isSelected: selection.isSelected,
    isAllSelected: selection.isAllSelected,
    isSomeSelected: selection.isSomeSelected,
  };
}

"use client";

import { useControllableState } from "@punctul/primitives/state";
import { useCallback, useMemo } from "react";
import type { ColumnDef } from "../table-types";

interface UseTableColumnVisibilityOptions<TData> {
  columns: ColumnDef<TData>[];
  hiddenColumns: Set<string> | undefined;
  defaultHiddenColumns: Set<string> | undefined;
  onHiddenColumnsChange: ((hidden: Set<string>) => void) | undefined;
}

/** Column visibility state and helpers for `useDataTable`. */
export function useTableColumnVisibility<TData>({
  columns,
  hiddenColumns: controlledHiddenColumns,
  defaultHiddenColumns,
  onHiddenColumnsChange,
}: UseTableColumnVisibilityOptions<TData>) {
  const [hiddenColumns, setHiddenColumns] = useControllableState<Set<string>>({
    value: controlledHiddenColumns,
    defaultValue: defaultHiddenColumns ?? new Set(),
    onChange: onHiddenColumnsChange,
  });

  const isColumnVisible = useCallback(
    (columnId: string) => !hiddenColumns.has(columnId),
    [hiddenColumns],
  );

  const toggleColumn = useCallback(
    (columnId: string) => {
      setHiddenColumns((prev) => {
        const next = new Set(prev);
        if (next.has(columnId)) {
          next.delete(columnId);
        } else {
          next.add(columnId);
        }
        return next;
      });
    },
    [setHiddenColumns],
  );

  // Keyed on `columns` itself: `cell` and `header` closures change without changing their source.
  const visibleColumns = useMemo(
    () => columns.filter((column) => !hiddenColumns.has(column.id)),
    [columns, hiddenColumns],
  );

  return { hiddenColumns, setHiddenColumns, visibleColumns, isColumnVisible, toggleColumn };
}

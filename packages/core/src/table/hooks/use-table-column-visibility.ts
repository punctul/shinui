"use client";

import { useControllableState } from "@punctul/primitives/state";
import { useCallback, useMemo, useRef } from "react";
import type { ColumnDef } from "../table-types";

interface UseTableColumnVisibilityOptions<TData> {
  columns: ColumnDef<TData>[];
  columnsSignature: string;
  hiddenColumns: Set<string> | undefined;
  defaultHiddenColumns: Set<string> | undefined;
  onHiddenColumnsChange: ((hidden: Set<string>) => void) | undefined;
}

/** Column visibility state and helpers for `useDataTable`. */
export function useTableColumnVisibility<TData>({
  columns,
  columnsSignature,
  hiddenColumns: controlledHiddenColumns,
  defaultHiddenColumns,
  onHiddenColumnsChange,
}: UseTableColumnVisibilityOptions<TData>) {
  const columnsRef = useRef(columns);
  columnsRef.current = columns;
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

  const hasDynamicHeader = columns.some(
    (column) =>
      column.header !== undefined &&
      typeof column.header !== "string" &&
      typeof column.header !== "function",
  );
  const dynamicHeaderToken = hasDynamicHeader ? columns : null;
  const visibleColumns = useMemo(() => {
    void columnsSignature;
    const source = dynamicHeaderToken ?? columnsRef.current;
    return source.filter((column) => !hiddenColumns.has(column.id));
  }, [columnsSignature, hiddenColumns, dynamicHeaderToken]);

  return { hiddenColumns, setHiddenColumns, visibleColumns, isColumnVisible, toggleColumn };
}

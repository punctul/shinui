"use client";

import { useControllableState } from "@punctul/primitives/state";
import { type RefObject, useCallback, useMemo } from "react";
import type { ColumnDef, SortDescriptor, SortDirection } from "./table-types";

/**
 * Shared collator: `localeCompare` with an options object allocates on every
 * comparison, which dominates sorting for large datasets.
 */
const SORT_COLLATOR = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

interface UseTableSortingOptions<TData> {
  rows: readonly TData[];
  columnsRef: RefObject<ColumnDef<TData>[]>;
  columnsSignature: string;
  sortDescriptors: SortDescriptor[] | undefined;
  defaultSortDescriptors: SortDescriptor[];
  onSortChange: ((descriptors: SortDescriptor[]) => void) | undefined;
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown;
  enableSorting: boolean;
}

function isMissingSortValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "number" && Number.isNaN(value)) return true;
  if (value instanceof Date && Number.isNaN(value.getTime())) return true;
  return false;
}

/** Multi-column sort state, column lookup, and sort click handling for `useDataTable`. */
export function useTableSorting<TData>({
  rows,
  columnsRef,
  columnsSignature,
  sortDescriptors: controlledSortDescriptors,
  defaultSortDescriptors,
  onSortChange,
  getCellValue,
  enableSorting,
}: UseTableSortingOptions<TData>) {
  const [sortDescriptors, setSortDescriptors] = useControllableState<SortDescriptor[]>({
    value: controlledSortDescriptors,
    defaultValue: defaultSortDescriptors,
    onChange: onSortChange,
  });

  // Pre-build column lookup Map: O(1) access in sort and resize pipelines.
  const columnMap = useMemo(() => {
    void columnsSignature;
    return new Map(columnsRef.current.map((c) => [c.id, c]));
  }, [columnsSignature, columnsRef]);

  const sortedData = useMemo(() => {
    if (!enableSorting || sortDescriptors.length === 0) return rows;

    return rows.toSorted((a, b) => {
      for (const { columnId, direction } of sortDescriptors) {
        const column = columnMap.get(columnId);
        if (!column) continue;

        const valA = getCellValue(a, column);
        const valB = getCellValue(b, column);

        if (valA === valB) continue;
        const missingA = isMissingSortValue(valA);
        const missingB = isMissingSortValue(valB);
        if (missingA && missingB) continue;
        if (missingA) return 1;
        if (missingB) return -1;

        let cmp = 0;
        if (typeof valA === "number" && typeof valB === "number") {
          cmp = valA - valB;
        } else if (valA instanceof Date && valB instanceof Date) {
          cmp = valA.getTime() - valB.getTime();
        } else if (typeof valA === "boolean" && typeof valB === "boolean") {
          cmp = Number(valA) - Number(valB);
        } else {
          cmp = SORT_COLLATOR.compare(String(valA), String(valB));
        }

        if (cmp !== 0) {
          return cmp * (direction === "asc" ? 1 : -1);
        }
      }
      return 0;
    });
  }, [rows, sortDescriptors, columnMap, getCellValue, enableSorting]);

  const handleSortClick = useCallback(
    (columnId: string, isShiftPressed: boolean) => {
      if (!enableSorting) return;
      setSortDescriptors((prev) => {
        const existingIndex = prev.findIndex((s) => s.columnId === columnId);
        const existing = prev[existingIndex];

        let nextDirection: SortDirection | null = "asc";
        if (existing) {
          nextDirection = existing.direction === "asc" ? "desc" : null;
        }

        if (!isShiftPressed) {
          // Single sort replacement
          return nextDirection ? [{ columnId, direction: nextDirection }] : [];
        }

        // Multi sort toggle
        if (nextDirection === null) {
          return prev.filter((s) => s.columnId !== columnId);
        }
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = { columnId, direction: nextDirection };
          return next;
        }
        return [...prev, { columnId, direction: nextDirection }];
      });
    },
    [enableSorting, setSortDescriptors],
  );

  return { sortDescriptors, setSortDescriptors, handleSortClick, sortedData, columnMap };
}

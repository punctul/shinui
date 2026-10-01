"use client";

import { useDebounce } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { type RefObject, useMemo } from "react";
import type { ColumnDef } from "./table-types";

interface UseTableFilteringOptions<TData> {
  data: readonly TData[];
  columnsRef: RefObject<ColumnDef<TData>[]>;
  columnsSignature: string;
  hiddenColumns: Set<string>;
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown;
  enableFiltering: boolean;
  filterDebounceMs: number;
  filterText: string | undefined;
  onFilterChange: ((text: string) => void) | undefined;
}

/** Global search state and the debounced filter pipeline for `useDataTable`. */
export function useTableFiltering<TData>({
  data,
  columnsRef,
  columnsSignature,
  hiddenColumns,
  getCellValue,
  enableFiltering,
  filterDebounceMs,
  filterText: controlledFilterText,
  onFilterChange,
}: UseTableFilteringOptions<TData>) {
  const [filterText, setFilterText] = useControllableState<string>({
    value: controlledFilterText,
    defaultValue: "",
    onChange: onFilterChange,
  });
  const debouncedFilter = useDebounce(filterText, filterDebounceMs);

  const filteredData = useMemo(() => {
    void columnsSignature;
    if (!enableFiltering || !debouncedFilter.trim()) return data;
    const query = debouncedFilter.toLowerCase().trim();
    // Hidden columns are not visible to the user, so they must not keep rows
    // alive by matching the global search.
    const cols = columnsRef.current.filter((column) => !hiddenColumns.has(column.id));

    return data.filter((row) =>
      cols.some((col) => {
        const value = getCellValue(row, col);
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(query);
      }),
    );
  }, [
    data,
    columnsSignature,
    debouncedFilter,
    getCellValue,
    enableFiltering,
    hiddenColumns,
    columnsRef,
  ]);

  return { filterText, setFilterText, debouncedFilter, filteredData };
}

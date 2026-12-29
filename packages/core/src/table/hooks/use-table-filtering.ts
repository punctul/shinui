"use client";

import { useDebounce } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { normalizeSearchText } from "@punctul/shared/text";
import { type RefObject, useMemo, useRef } from "react";
import type { ColumnDef } from "../table-types";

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

  // Lazily build and cache folded cell text on the first non-empty query
  // so 100k-row tables allocate zero search strings while filtering is idle.
  const indexCacheRef = useRef<{
    data: readonly TData[];
    columnsSignature: string;
    hiddenColumns: Set<string>;
    rows: string[][];
  } | null>(null);
  const hasActiveQuery = enableFiltering && debouncedFilter.trim().length > 0;
  const searchableRows = useMemo(() => {
    void columnsSignature;
    if (!hasActiveQuery) {
      // Release the lowercase text index once the query clears.
      indexCacheRef.current = null;
      return null;
    }
    const cached = indexCacheRef.current;
    if (
      cached &&
      cached.data === data &&
      cached.columnsSignature === columnsSignature &&
      cached.hiddenColumns === hiddenColumns
    ) {
      return cached.rows;
    }
    const cols = columnsRef.current.filter((column) => !hiddenColumns.has(column.id));
    const built = data.map((row) => {
      const texts: string[] = [];
      for (const col of cols) {
        const value = getCellValue(row, col);
        if (value !== null && value !== undefined) {
          texts.push(normalizeSearchText(String(value)));
        }
      }
      return texts;
    });
    indexCacheRef.current = { data, columnsSignature, hiddenColumns, rows: built };
    return built;
  }, [data, columnsSignature, getCellValue, hasActiveQuery, hiddenColumns, columnsRef]);

  const filteredData = useMemo(() => {
    void columnsSignature;
    if (!enableFiltering || !debouncedFilter.trim() || !searchableRows) return data;
    const query = normalizeSearchText(debouncedFilter).trim();
    // Hidden columns are not visible to the user, so they must not keep rows
    // alive by matching the global search.
    return data.filter((_row, index) =>
      searchableRows[index]?.some((text) => text.includes(query)),
    );
  }, [data, columnsSignature, debouncedFilter, enableFiltering, searchableRows]);

  return { filterText, setFilterText, debouncedFilter, filteredData };
}

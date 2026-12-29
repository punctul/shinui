"use client";

import { useControllableState } from "@punctul/primitives/state";
import { clamp } from "@punctul/shared/math";
import { useMemo } from "react";

interface UseTablePaginationOptions<TData> {
  rows: readonly TData[];
  /** Server total; `rows` is then already the current page. */
  rowCount: number | undefined;
  pageSize: number | undefined;
  virtualized: boolean;
  page: number | undefined;
  defaultPage: number;
  onPageChange: ((page: number) => void) | undefined;
}

/** Pagination state and the page slice for `useDataTable`. */
export function useTablePagination<TData>({
  rows,
  rowCount,
  pageSize,
  virtualized,
  page: controlledPage,
  defaultPage,
  onPageChange,
}: UseTablePaginationOptions<TData>) {
  const [currentPage, setCurrentPage] = useControllableState<number>({
    value: controlledPage,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });

  // Pagination is disabled when virtualized: the caller windows the full set.
  const totalPages =
    pageSize && !virtualized ? Math.max(1, Math.ceil((rowCount ?? rows.length) / pageSize)) : 1;
  // Clamp so a shrinking dataset or out-of-range page can never strand the user on an empty page.
  const safePage = clamp(currentPage, 1, totalPages);

  // Global index of the first row on this page: used so a fallback row id (no
  // explicit `id`/`key`) is stable across pages instead of colliding page-locally.
  const rowIndexBase = pageSize && !virtualized ? (safePage - 1) * pageSize : 0;

  const pageRows = useMemo(() => {
    if (!pageSize || virtualized || rowCount !== undefined) return rows;
    const startIndex = (safePage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, rowCount, pageSize, safePage, virtualized]);

  return { currentPage: safePage, setCurrentPage, totalPages, pageSize, rowIndexBase, pageRows };
}

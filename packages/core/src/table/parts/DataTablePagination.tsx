"use client";

import type { Dispatch, ReactNode, SetStateAction } from "react";
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from "../../pagination";
import { NativeSelect } from "../../select/native";
import type { DataTableLabels } from "../data-table-types";
import type { TableDensity } from "../table-types";

export type PageWindowItem = number | "ellipsis";

/** Positive finite page size check shared by controlled and uncontrolled pagination. */
export function isPositivePageSize(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/**
 * Keeps only positive integer options, deduped and sorted ascending so the
 * selector order is stable and `pageSizeOptions[0]` is always a valid default.
 */
export function normalizePageSizeOptions(options: readonly number[] | undefined): number[] {
  if (!options) return [];
  const unique = new Set<number>();
  for (const option of options) {
    if (Number.isInteger(option) && option > 0) unique.add(option);
  }
  return [...unique].toSorted((a, b) => a - b);
}

/**
 * Windowed page list: all pages up to 7, otherwise pinned first/last pages
 * with a 3-page (or 4-page immediate) window around the current page and an
 * ellipsis on each skipped gap.
 */
export function getPageWindow(currentPage: number, totalPages: number): PageWindowItem[] {
  if (totalPages <= 0) return [];
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const current = Math.min(Math.max(1, Math.trunc(currentPage)), totalPages);
  if (current <= 3) return [1, 2, 3, 4, "ellipsis", totalPages];
  if (current >= totalPages - 2) {
    return [1, "ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", totalPages];
}

interface DataTablePaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions: readonly number[];
  density: TableDensity;
  labels: DataTableLabels | undefined;
  pageStatus: ReactNode;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  onPageSizeChange: (pageSize: number) => void;
}

/** Page navigation footer rendered when the DataTable paginates. */
export function DataTablePagination({
  currentPage,
  totalPages,
  pageSize,
  pageSizeOptions,
  density,
  labels,
  pageStatus,
  setCurrentPage,
  onPageSizeChange,
}: DataTablePaginationProps) {
  const showPageSizeSelector = pageSizeOptions.length > 0;
  const sizeChoices = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].toSorted((a, b) => a - b);
  const pageWindow = totalPages > 1 ? getPageWindow(currentPage, totalPages) : [];

  return (
    <div className="shin-table-pagination">
      <div role="status" aria-live="polite">
        {pageStatus}
      </div>
      <div className="shin-table-pagination-controls">
        {showPageSizeSelector && (
          <div className="shin-table-pagination-size">
            <NativeSelect
              density={density}
              aria-label={labels?.rowsPerPage ?? "Rows per page"}
              value={String(pageSize)}
              onChange={(event) => {
                const next = Number.parseInt(event.target.value, 10);
                if (!Number.isNaN(next) && next > 0) onPageSizeChange(next);
              }}
            >
              {sizeChoices.map((option) => (
                <option key={option} value={String(option)}>
                  {`${option} / page`}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
        {totalPages > 1 && (
          <PaginationRoot
            className="shin-table-pagination-pages"
            density={density}
            aria-label={labels?.tablePagination ?? "Table pagination"}
          >
            <PaginationContent>
              <PaginationPrev
                label={labels?.previousPage ?? "Previous"}
                ariaLabel={labels?.previousPage ?? "Previous page"}
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              />
              {pageWindow.map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationEllipsis key={`ellipsis-${index}`} />
                ) : (
                  <PaginationItem
                    key={item}
                    isActive={item === currentPage}
                    aria-label={labels?.pageNumber?.(item) ?? `Page ${item}`}
                    onClick={() => setCurrentPage(item)}
                  >
                    {item}
                  </PaginationItem>
                ),
              )}
              <PaginationNext
                label={labels?.nextPage ?? "Next"}
                ariaLabel={labels?.nextPage ?? "Next page"}
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              />
            </PaginationContent>
          </PaginationRoot>
        )}
      </div>
    </div>
  );
}

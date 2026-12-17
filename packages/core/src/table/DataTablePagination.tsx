"use client";

import type { Dispatch, ReactNode, SetStateAction } from "react";
import { PaginationContent, PaginationNext, PaginationPrev, PaginationRoot } from "../pagination";
import type { DataTableLabels } from "./data-table-types";
import type { TableDensity } from "./table-types";

interface DataTablePaginationProps {
  currentPage: number;
  totalPages: number;
  density: TableDensity;
  labels: DataTableLabels | undefined;
  pageStatus: ReactNode;
  setCurrentPage: Dispatch<SetStateAction<number>>;
}

/** Page navigation footer rendered when the DataTable paginates. */
export function DataTablePagination({
  currentPage,
  totalPages,
  density,
  labels,
  pageStatus,
  setCurrentPage,
}: DataTablePaginationProps) {
  return (
    <div className="shin-table-pagination">
      <div role="status" aria-live="polite">
        {pageStatus}
      </div>
      <PaginationRoot
        className="shin-table-pagination-nav"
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
          <PaginationNext
            label={labels?.nextPage ?? "Next"}
            ariaLabel={labels?.nextPage ?? "Next page"}
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          />
        </PaginationContent>
      </PaginationRoot>
    </div>
  );
}

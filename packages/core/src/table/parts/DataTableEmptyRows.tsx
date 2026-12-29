import type { ReactNode } from "react";
import { Skeleton } from "../../skeleton";
import { TableCell, TableRow } from "../Table";
import type { ColumnDef } from "../table-types";

const SKELETON_WIDTHS = ["70%", "85%", "55%", "65%", "80%"] as const;

interface DataTableEmptyRowsProps<TData extends Record<string, unknown>> {
  hasError: boolean;
  loading: boolean;
  columns: readonly ColumnDef<TData>[];
  columnSpan: number;
  hasExpander: boolean;
  hasSelection: boolean;
  emptyContent: ReactNode;
}

/** Body of a table without rows: nothing on error, skeletons while loading, else the message. */
export function DataTableEmptyRows<TData extends Record<string, unknown>>({
  hasError,
  loading,
  columns,
  columnSpan,
  hasExpander,
  hasSelection,
  emptyContent,
}: DataTableEmptyRowsProps<TData>) {
  if (hasError) return null;
  if (!loading) {
    return (
      <TableRow>
        <TableCell colSpan={columnSpan} className="shin-table-empty-cell">
          {emptyContent}
        </TableCell>
      </TableRow>
    );
  }
  return Array.from({ length: 5 }, (_, rowIdx) => (
    <TableRow key={`skeleton-${rowIdx}`} aria-hidden="true">
      {hasExpander && <TableCell className="shin-table-expander-cell" />}
      {hasSelection && <TableCell className="shin-table-selection-cell" />}
      {columns.map((column, colIdx) => (
        <TableCell key={column.id} className="shin-table-skeleton-cell">
          <Skeleton
            animation="pulse"
            height="0.875rem"
            width={SKELETON_WIDTHS[(rowIdx + colIdx) % SKELETON_WIDTHS.length] ?? "70%"}
          />
        </TableCell>
      ))}
    </TableRow>
  ));
}

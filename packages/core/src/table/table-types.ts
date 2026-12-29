import type { ShinDensity } from "@punctul/tokens";
import type { ReactNode } from "react";

export type SortDirection = "asc" | "desc";

export interface SortDescriptor {
  columnId: string;
  direction: SortDirection;
}

export type TableDensity = ShinDensity;

export type SelectionMode = "none" | "single" | "multiple";

/**
 * Double-click behavior on the resize handle:
 * - `fit-content` grows the column to its widest visible cell (default).
 * - `declared` restores the `width` declared on the column.
 */
type ColumnResizeMode = "fit-content" | "declared";

/** Rows the virtualizer wants, overscan included: `start` inclusive, `end` exclusive. */
export interface TableRange {
  start: number;
  end: number;
}

export interface HeaderContext<TData> {
  column: ColumnDef<TData>;
  isSorted: boolean;
  sortDirection: SortDirection | null;
  sortPriority?: number;
}

export interface CellContext<TData> {
  row: TData;
  value: unknown;
  index: number;
}

/** Summary shown in a group row. The named ones skip empty and non-numeric cells. */
export type Aggregate<TData> =
  | "sum"
  | "avg"
  | "min"
  | "max"
  | "count"
  | ((values: unknown[], rows: readonly TData[]) => ReactNode);

export interface ColumnDef<TData> {
  /** Value shown for this column in group rows (see `DataTable` `groupBy`). */
  aggregate?: Aggregate<TData>;
  /** Unique column identifier */
  id: string;
  /** Header label or render function */
  header: ReactNode | ((context: HeaderContext<TData>) => ReactNode);
  /** Key of row data object */
  accessorKey?: keyof TData;
  /** Custom accessor function to extract value */
  accessorFn?: (row: TData) => unknown;
  /** Custom cell renderer */
  cell?: (context: CellContext<TData>) => ReactNode;
  /** Enable sorting on this column (default: true if accessorKey/accessorFn present) */
  enableSorting?: boolean;
  /** Enable drag-to-resize on this column */
  enableResizing?: boolean;
  /** Double-click behavior on the resize handle (default: "fit-content") */
  resizeMode?: ColumnResizeMode;
  /** Initial or fixed column width in pixels */
  width?: number;
  /** Minimum width during resize (default: 60) */
  minWidth?: number;
  /** Maximum width during resize (default: 800) */
  maxWidth?: number;
  /** Content alignment */
  align?: "start" | "center" | "end" | "left" | "right";
  /** Use tabular figures for numeric columns (also apply an end alignment). */
  numeric?: boolean;
  /**
   * Freeze column to start or end of table. Sticky columns switch the table to
   * fixed layout; widths come from controlled widths, `width`, or the shared
   * 150px default.
   */
  sticky?: "start" | "end";
}

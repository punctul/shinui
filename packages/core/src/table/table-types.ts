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

export interface ColumnDef<TData> {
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
  align?: "left" | "center" | "right";
  /**
   * Freeze column to start or end of table. Multiple frozen columns stack by
   * their effective width; declare `width` (or control `columnWidths`) for
   * accurate offsets when using more than one frozen column per edge.
   */
  sticky?: "start" | "end";
}

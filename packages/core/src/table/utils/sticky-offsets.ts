import type { ColumnDef } from "../table-types";
import { DEFAULT_COLUMN_WIDTH } from "./table-constants";

/** Logical offsets for one sticky column, in pixels from its inline edge. */
export interface StickyColumnOffset {
  start?: number;
  end?: number;
}

function effectiveWidth<TData>(
  column: ColumnDef<TData>,
  columnWidths: ReadonlyMap<string, number>,
): number {
  return columnWidths.get(column.id) ?? column.width ?? DEFAULT_COLUMN_WIDTH;
}

/** Floor for a column that declares no width, before a virtualized table scrolls sideways. */
const MIN_FLUID_COLUMN_WIDTH = 120;

/** Narrowest a fixed-layout table may get before its columns are unreadable. */
export function getTableMinWidth<TData>(
  columns: readonly ColumnDef<TData>[],
  columnWidths: ReadonlyMap<string, number>,
  extraWidth = 0,
): number {
  return columns.reduce(
    (total, column) =>
      total +
      (column.sticky
        ? effectiveWidth(column, columnWidths)
        : (columnWidths.get(column.id) ??
          column.width ??
          column.minWidth ??
          MIN_FLUID_COLUMN_WIDTH)),
    extraWidth,
  );
}

/**
 * Cumulative `inset-inline-start` / `inset-inline-end` offsets for frozen
 * columns. Multiple sticky columns at the same edge must not stack on top of
 * each other, so each one is offset by the combined width of the sticky
 * columns before it (start) or after it (end).
 *
 * Widths come from the controlled/measured width map, then the declared
 * `column.width`, then the table's shared default width. Non-sticky columns between
 * two frozen columns scroll underneath and do not contribute to the offset.
 */
export function getStickyColumnOffsets<TData>(
  columns: readonly ColumnDef<TData>[],
  columnWidths: ReadonlyMap<string, number>,
  initialStartOffset = 0,
): Map<string, StickyColumnOffset> {
  const offsets = new Map<string, StickyColumnOffset>();

  let start = initialStartOffset;
  for (const column of columns) {
    if (column.sticky !== "start") continue;
    offsets.set(column.id, { start });
    start += effectiveWidth(column, columnWidths);
  }

  let end = 0;
  for (let index = columns.length - 1; index >= 0; index -= 1) {
    const column = columns[index];
    if (column?.sticky !== "end") continue;
    const existing = offsets.get(column.id);
    offsets.set(column.id, { ...existing, end });
    end += effectiveWidth(column, columnWidths);
  }

  return offsets;
}

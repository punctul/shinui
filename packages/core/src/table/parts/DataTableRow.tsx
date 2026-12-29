import { type CSSProperties, memo } from "react";
import type { DataTableLabels } from "../data-table-types";
import { TableCell, TableRow } from "../Table";
import type { ColumnDef, SelectionMode } from "../table-types";
import type { StickyColumnOffset } from "../utils/sticky-offsets";
import { resolveTableAlign } from "../utils/table-constants";

interface DataTableRowProps<TData extends Record<string, unknown>> {
  row: TData;
  index: number;
  columns: ColumnDef<TData>[];
  selectionMode: SelectionMode;
  selectionGroupName: string;
  selected: boolean;
  extractRowId: (row: TData, index: number) => string | number;
  handleSelectRow: (id: string | number) => void;
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown;
  height?: number | undefined;
  /** 1-based row index for `aria-rowindex` (header is row 1). */
  rowIndex?: number | undefined;
  showExpander?: boolean;
  canExpand?: boolean;
  expanded?: boolean;
  onToggleExpand?: (rowId: string | number) => void;
  /** Precomputed global row id (falls back to `extractRowId(row, index)`). */
  rowId?: string | number;
  /** Stable per-table prefix so expanded detail IDs stay unique across multiple tables. */
  tableId?: string;
  labels?: DataTableLabels | undefined;
  /** Virtualizer measurement ref (`useVirtualList.measureElement`). */
  measureRef?: ((node: HTMLElement | null) => (() => void) | undefined) | undefined;
  /** Virtual index used by the measurement engine. */
  dataIndex?: number | undefined;
  /** Cumulative logical offsets for frozen columns. */
  stickyOffsets?: ReadonlyMap<string, StickyColumnOffset> | undefined;
  expanderStickyOffset?: number | undefined;
  selectionStickyOffset?: number | undefined;
}

function DataTableRowInner<TData extends Record<string, unknown>>({
  row,
  index,
  columns,
  selectionMode,
  selectionGroupName,
  selected,
  extractRowId,
  handleSelectRow,
  getCellValue,
  height,
  rowIndex,
  showExpander = false,
  canExpand = false,
  expanded = false,
  onToggleExpand,
  rowId: providedRowId,
  tableId,
  labels,
  measureRef,
  dataIndex,
  stickyOffsets,
  expanderStickyOffset,
  selectionStickyOffset,
}: DataTableRowProps<TData>) {
  const rowId = providedRowId ?? extractRowId(row, index);
  const detailId = tableId ? `${tableId}-${rowId}-details` : `${rowId}-details`;
  const isSelected = selected;

  return (
    <TableRow
      ref={measureRef}
      selected={isSelected}
      aria-rowindex={rowIndex}
      data-row-id={String(rowId)}
      data-index={dataIndex}
      style={height !== undefined ? { height: `${height}px` } : undefined}
    >
      {showExpander && (
        <TableCell
          className="shin-table-expander-cell"
          sticky={expanderStickyOffset !== undefined ? "start" : undefined}
          style={
            expanderStickyOffset !== undefined
              ? { insetInlineStart: `${expanderStickyOffset}px` }
              : undefined
          }
        >
          {canExpand && (
            <button
              type="button"
              className="shin-table-expand-trigger shin-touch-target"
              aria-expanded={expanded}
              aria-controls={detailId}
              aria-label={
                expanded
                  ? (labels?.collapseRow ?? "Collapse row")
                  : (labels?.expandRow ?? "Expand row")
              }
              onClick={() => onToggleExpand?.(rowId)}
            >
              <span
                className="shin-table-expand-icon"
                data-expanded={expanded ? "true" : undefined}
              >
                ▸
              </span>
            </button>
          )}
        </TableCell>
      )}

      {selectionMode !== "none" && (
        <TableCell
          className="shin-table-selection-cell"
          sticky={selectionStickyOffset !== undefined ? "start" : undefined}
          style={{
            textAlign: "center",
            ...(selectionStickyOffset !== undefined
              ? { insetInlineStart: `${selectionStickyOffset}px` }
              : null),
          }}
        >
          <label className="shin-table-selection-target shin-touch-target">
            <input
              type={selectionMode === "single" ? "radio" : "checkbox"}
              className="shin-table-selection-checkbox"
              name={selectionGroupName}
              checked={isSelected}
              onChange={() => handleSelectRow(rowId)}
              aria-label={labels?.selectRow?.(rowId) ?? `Select row ${rowId}`}
            />
          </label>
        </TableCell>
      )}

      {columns.map((column) => {
        const value = getCellValue(row, column);
        const content = column.cell ? column.cell({ row, value, index }) : String(value ?? "");
        const offset = stickyOffsets?.get(column.id);
        const style: CSSProperties = {};
        if (offset?.start !== undefined) style.insetInlineStart = `${offset.start}px`;
        if (offset?.end !== undefined) style.insetInlineEnd = `${offset.end}px`;

        return (
          <TableCell
            key={column.id}
            sticky={column.sticky}
            align={resolveTableAlign(column.align)}
            numeric={column.numeric}
            style={style}
          >
            {content}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

/**
 * Memoized row: with per-row `selected` (instead of the whole `selectedKeys`
 * Set) and stable handlers, selecting one row no longer reconciles every row.
 */
export const DataTableRow = memo(DataTableRowInner) as typeof DataTableRowInner;

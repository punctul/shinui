import { Fragment, type ReactNode } from "react";
import type { DataTableLabels } from "../data-table-types";
import { TableCell, TableRow } from "../Table";
import type { ColumnDef, SelectionMode } from "../table-types";
import type { StickyColumnOffset } from "../utils/sticky-offsets";
import { DataTableRow } from "./DataTableRow";

interface DataTablePageRowsProps<TData extends Record<string, unknown>> {
  rows: readonly TData[];
  rowIndexBase: number;
  rowAriaIndex: ReadonlyMap<string | number, { row: number; detail?: number }>;
  columns: ColumnDef<TData>[];
  columnSpan: number;
  selectionMode: SelectionMode;
  selectionGroupName: string;
  selectedKeys: ReadonlySet<string | number>;
  tableId: string;
  extractRowId: (row: TData, index: number) => string | number;
  handleSelectRow: (id: string | number) => void;
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown;
  hasExpander: boolean;
  canExpandRow: (row: TData, index: number) => boolean;
  isExpanded: (id: string | number) => boolean;
  closingRowIds: ReadonlySet<string | number>;
  onToggleExpand: (id: string | number) => void;
  renderExpandedRow: ((row: TData, index: number) => ReactNode) | undefined;
  labels: DataTableLabels | undefined;
  stickyOffsets: ReadonlyMap<string, StickyColumnOffset> | undefined;
  expanderStickyOffset: number | undefined;
  selectionStickyOffset: number | undefined;
}

/** Body of a flat, paginated table, including expanded detail rows. */
export function DataTablePageRows<TData extends Record<string, unknown>>({
  rows,
  rowIndexBase,
  rowAriaIndex,
  columns,
  columnSpan,
  selectionMode,
  selectionGroupName,
  selectedKeys,
  tableId,
  extractRowId,
  handleSelectRow,
  getCellValue,
  hasExpander,
  canExpandRow,
  isExpanded,
  closingRowIds,
  onToggleExpand,
  renderExpandedRow,
  labels,
  stickyOffsets,
  expanderStickyOffset,
  selectionStickyOffset,
}: DataTablePageRowsProps<TData>) {
  return rows.map((row, index) => {
    const absoluteIndex = index + rowIndexBase;
    const rowId = extractRowId(row, absoluteIndex);
    const canExpand = hasExpander && canExpandRow(row, absoluteIndex);
    const expanded = canExpand && isExpanded(rowId);
    const closingExpand = canExpand && closingRowIds.has(rowId);

    return (
      <Fragment key={rowId}>
        <DataTableRow
          row={row}
          index={absoluteIndex}
          rowIndex={rowAriaIndex.get(rowId)?.row ?? absoluteIndex + 2}
          columns={columns}
          selectionMode={selectionMode}
          selectionGroupName={selectionGroupName}
          selected={selectedKeys.has(rowId)}
          rowId={rowId}
          tableId={tableId}
          extractRowId={extractRowId}
          handleSelectRow={handleSelectRow}
          getCellValue={getCellValue}
          showExpander={hasExpander}
          canExpand={canExpand}
          expanded={expanded}
          onToggleExpand={onToggleExpand}
          labels={labels}
          stickyOffsets={stickyOffsets}
          expanderStickyOffset={expanderStickyOffset}
          selectionStickyOffset={selectionStickyOffset}
        />

        {(expanded || closingExpand) && renderExpandedRow && (
          <TableRow
            id={`${tableId}-${rowId}-details`}
            data-row-id={`${tableId}-${rowId}-details`}
            aria-rowindex={rowAriaIndex.get(rowId)?.detail}
            data-state={expanded ? "expanded" : "closing"}
          >
            <TableCell colSpan={columnSpan} className="shin-table-detail-cell">
              <div
                className="shin-table-expand-wrapper"
                data-expanded={expanded ? "true" : "false"}
              >
                <div className="shin-table-expand-wrapper-inner">
                  <div className="shin-table-expand-body">
                    {renderExpandedRow(row, absoluteIndex)}
                  </div>
                </div>
              </div>
            </TableCell>
          </TableRow>
        )}
      </Fragment>
    );
  });
}

"use client";

import type {
  ChangeEvent,
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import type { DataTableLabels } from "../data-table-types";
import { TableHead, TableHeader, TableRow } from "../Table";
import type { ColumnDef, HeaderContext, SelectionMode, SortDescriptor } from "../table-types";
import { DEFAULT_COLUMN_WIDTH, resolveTableAlign } from "../utils/table-constants";
import { DataTableResizeHandle } from "./DataTableResizeHandle";
import { DataTableSortTrigger } from "./DataTableSortTrigger";

export interface DataTableHeaderProps<TData extends Record<string, unknown>> {
  visibleColumns: readonly ColumnDef<TData>[];
  hasExpander: boolean;
  selectionMode: SelectionMode;
  expanderStickyOffset?: number | undefined;
  selectionStickyOffset?: number | undefined;
  sortedCount: number;
  isAllSelected: boolean;
  isSomeSelected: boolean;
  onSelectAll: (e: ChangeEvent<HTMLInputElement>) => void;
  pageSize?: number | undefined;
  virtualized: boolean;
  enableSorting: boolean;
  sortDescriptors: readonly SortDescriptor[];
  onSortClick: (columnId: string, multi: boolean) => void;
  onResetPage: () => void;
  columnWidths: ReadonlyMap<string, number>;
  stickyOffsets: ReadonlyMap<string, { start?: number; end?: number }>;
  enableColumnResizing: boolean;
  resizingColumnId: string | null;
  onResizePointerDown: (
    e: ReactPointerEvent<HTMLDivElement>,
    columnId: string,
    currentWidth: number,
  ) => void;
  onResizePointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onResizePointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onResizePointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onResizeKeyDown: (
    e: ReactKeyboardEvent<HTMLDivElement>,
    columnId: string,
    currentWidth: number,
  ) => void;
  onResizeDoubleClick: (columnId: string, th: HTMLTableCellElement | null) => void;
  labels?: DataTableLabels | undefined;
}

export function DataTableHeader<TData extends Record<string, unknown>>({
  visibleColumns,
  hasExpander,
  selectionMode,
  expanderStickyOffset,
  selectionStickyOffset,
  sortedCount,
  isAllSelected,
  isSomeSelected,
  onSelectAll,
  pageSize,
  virtualized,
  enableSorting,
  sortDescriptors,
  onSortClick,
  onResetPage,
  columnWidths,
  stickyOffsets,
  enableColumnResizing,
  resizingColumnId,
  onResizePointerDown,
  onResizePointerMove,
  onResizePointerUp,
  onResizePointerCancel,
  onResizeKeyDown,
  onResizeDoubleClick,
  labels,
}: DataTableHeaderProps<TData>) {
  return (
    <TableHeader>
      <TableRow>
        {hasExpander && (
          <TableHead
            className="shin-table-expander-cell"
            data-sticky={expanderStickyOffset !== undefined ? "start" : undefined}
            style={
              expanderStickyOffset !== undefined
                ? { insetInlineStart: `${expanderStickyOffset}px` }
                : undefined
            }
            aria-label={labels?.rowDetails ?? "Row details"}
          />
        )}

        {selectionMode === "multiple" && (
          <TableHead
            className="shin-table-selection-cell"
            data-sticky={selectionStickyOffset !== undefined ? "start" : undefined}
            style={
              selectionStickyOffset !== undefined
                ? { insetInlineStart: `${selectionStickyOffset}px` }
                : undefined
            }
          >
            <label className="shin-table-selection-target shin-touch-target">
              <input
                type="checkbox"
                className="shin-table-selection-checkbox"
                disabled={sortedCount === 0}
                checked={sortedCount > 0 && isAllSelected}
                ref={(el) => {
                  if (el) el.indeterminate = isSomeSelected;
                }}
                onChange={onSelectAll}
                aria-label={
                  pageSize
                    ? (labels?.selectAllOnPage ?? "Select all rows on this page")
                    : (labels?.selectAll ?? "Select all rows")
                }
              />
            </label>
          </TableHead>
        )}
        {selectionMode === "single" && (
          <TableHead
            className="shin-table-selection-cell"
            data-sticky={selectionStickyOffset !== undefined ? "start" : undefined}
            style={
              selectionStickyOffset !== undefined
                ? { insetInlineStart: `${selectionStickyOffset}px` }
                : undefined
            }
          />
        )}

        {visibleColumns.map((column) => {
          const sortDescriptor = sortDescriptors.find((s) => s.columnId === column.id);
          const isSorted = Boolean(sortDescriptor);
          const sortDirection = sortDescriptor?.direction ?? null;
          const sortPriority =
            isSorted && sortDescriptors.length > 1
              ? sortDescriptors.findIndex((s) => s.columnId === column.id) + 1
              : 0;
          const isSortable =
            enableSorting &&
            (column.enableSorting ?? Boolean(column.accessorKey || column.accessorFn));
          const currentWidth = columnWidths.get(column.id) ?? column.width ?? DEFAULT_COLUMN_WIDTH;

          const headerContext: HeaderContext<TData> = {
            column,
            isSorted,
            sortDirection,
          };

          const headerContent =
            typeof column.header === "function" ? column.header(headerContext) : column.header;

          const offset = stickyOffsets.get(column.id);
          const align = resolveTableAlign(column.align);
          const style: CSSProperties = {
            width:
              column.width !== undefined ||
              columnWidths.has(column.id) ||
              column.sticky !== undefined
                ? `${currentWidth}px`
                : undefined,
          };
          if (offset?.start !== undefined) style.insetInlineStart = `${offset.start}px`;
          if (offset?.end !== undefined) style.insetInlineEnd = `${offset.end}px`;

          return (
            <TableHead
              key={column.id}
              sticky={column.sticky}
              align={align}
              numeric={column.numeric}
              style={style}
              aria-sort={
                isSorted ? (sortDirection === "asc" ? "ascending" : "descending") : undefined
              }
            >
              <div className="shin-table-head-content" data-align={align ?? "start"}>
                {isSortable ? (
                  <DataTableSortTrigger
                    headerContent={headerContent}
                    isSorted={isSorted}
                    sortDirection={sortDirection}
                    sortPriority={sortPriority}
                    onClick={(e) => {
                      onSortClick(column.id, e.shiftKey);
                      if (pageSize && !virtualized) onResetPage();
                    }}
                    label={
                      labels?.sortBy?.(
                        typeof column.header === "string" ? column.header : column.id,
                      ) ??
                      (typeof column.header === "string"
                        ? `Sort by ${column.header}`
                        : `Sort by column ${column.id}`)
                    }
                  />
                ) : (
                  <span>{headerContent}</span>
                )}
              </div>

              {enableColumnResizing && (column.enableResizing ?? true) && (
                <DataTableResizeHandle
                  label={
                    labels?.resizeColumn?.(
                      typeof column.header === "string" ? column.header : column.id,
                    ) ??
                    `Resize column ${typeof column.header === "string" ? column.header : column.id}`
                  }
                  width={currentWidth}
                  minWidth={column.minWidth ?? 60}
                  maxWidth={column.maxWidth ?? 800}
                  active={resizingColumnId === column.id}
                  onPointerDown={(e) => onResizePointerDown(e, column.id, currentWidth)}
                  onPointerMove={onResizePointerMove}
                  onPointerUp={onResizePointerUp}
                  onPointerCancel={onResizePointerCancel}
                  onKeyDown={(e) => onResizeKeyDown(e, column.id, currentWidth)}
                  onDoubleClick={(e) =>
                    onResizeDoubleClick(column.id, e.currentTarget.closest("th"))
                  }
                />
              )}
            </TableHead>
          );
        })}
      </TableRow>
    </TableHeader>
  );
}

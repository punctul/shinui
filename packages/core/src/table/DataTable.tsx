"use client";

import { useReducedMotion } from "@punctul/primitives/sensors";
import { cn } from "@punctul/shared/style";
import { SHIN_TABLE_ROW_HEIGHTS } from "@punctul/tokens";
import {
  type CSSProperties,
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Skeleton } from "../skeleton";
import { DataTableColumnToggle } from "./DataTableColumnToggle";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableResizeHandle } from "./DataTableResizeHandle";
import { DataTableRow } from "./DataTableRow";
import { DataTableSortTrigger } from "./DataTableSortTrigger";
import { DataTableToolbar } from "./DataTableToolbar";
import type { DataTableProps } from "./data-table-types";
import { getStickyColumnOffsets } from "./sticky-offsets";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table";
import { DEFAULT_COLUMN_WIDTH } from "./table-constants";
import type { HeaderContext } from "./table-types";
import { useDataTable } from "./use-data-table";
import { useSortAnnouncement } from "./use-sort-announcement";
import { useSortFlip } from "./use-sort-flip";
import { VirtualizedTableBody } from "./VirtualizedTableBody";

/** Exit window for the expanded detail row: grid-rows transition + buffer. */
const EXPAND_CLOSE_WINDOW_MS = 400;

export function DataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  columnsKey,
  density = "default",
  stickyHeader = false,
  enableSorting = true,
  enableFiltering = false,
  enableColumnResizing = false,
  selectionMode = "none",
  selectedKeys: controlledSelectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  getRowId,
  pageSize,
  sortDescriptors: controlledSortDescriptors,
  defaultSortDescriptors,
  onSortChange,
  filterText: controlledFilterText,
  onFilterChange,
  page: controlledPage,
  defaultPage,
  onPageChange,
  filterDebounceMs,
  columnWidths: controlledColumnWidths,
  defaultColumnWidths,
  onColumnWidthsChange,
  caption,
  virtualized = false,
  virtualRowHeight,
  virtualHeight = 400,
  emptyContent = "No data available",
  loading = false,
  filterPlaceholder = "Filter records...",
  filterLabel,
  labels,
  hiddenColumns: controlledHiddenColumns,
  defaultHiddenColumns,
  onHiddenColumnsChange,
  enableColumnVisibility = false,
  toolbarActions,
  expandedKeys: controlledExpandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  getRowCanExpand,
  renderExpandedRow,
  animateSort = false,
  className,
}: DataTableProps<TData>) {
  const reducedMotion = useReducedMotion();

  // 1. Headless table logic engine
  const {
    rows: paginatedData,
    rawRows: sortedData,
    selection: { selectedKeys, handleSelectRow, handleSelectAll, isAllSelected, isSomeSelected },
    sorting: { sortDescriptors, handleSortClick },
    filtering: { filterText, setFilterText, debouncedFilter },
    pagination: { currentPage, totalPages, setCurrentPage, rowIndexBase },
    columnResizing: {
      columnWidths,
      resizingColumnId,
      handleResizePointerDown,
      handleResizePointerMove,
      handleResizePointerUp,
      handleResizePointerCancel,
      handleResizeKeyDown,
      handleResizeDoubleClick,
    },
    columnVisibility: { visibleColumns, hiddenColumns, toggleColumn },
    rowExpansion: { expandedKeys, isExpanded, toggleRowExpanded, getRowCanExpand: canExpandRow },
    extractRowId,
    getCellValue,
  } = useDataTable({
    data,
    columns,
    columnsKey,
    enableSorting,
    enableFiltering,
    selectionMode,
    selectedKeys: controlledSelectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    getRowId,
    pageSize,
    sortDescriptors: controlledSortDescriptors,
    defaultSortDescriptors,
    onSortChange,
    filterText: controlledFilterText,
    onFilterChange,
    page: controlledPage,
    defaultPage,
    onPageChange,
    filterDebounceMs,
    columnWidths: controlledColumnWidths,
    defaultColumnWidths,
    onColumnWidthsChange,
    virtualized,
    hiddenColumns: controlledHiddenColumns,
    defaultHiddenColumns,
    onHiddenColumnsChange,
    expandedKeys: controlledExpandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
    getRowCanExpand,
  });

  const stickyOffsets = useMemo(
    () => getStickyColumnOffsets(visibleColumns, columnWidths),
    [visibleColumns, columnWidths],
  );
  // Auto table layout can widen a column past its declared width, which makes
  // the next frozen column start too early. Fixed layout honors the widths that
  // the offsets are computed from.
  const hasStickyColumns = visibleColumns.some((column) => column.sticky !== undefined);

  // Virtualization container ref
  const virtualContainerRef = useRef<HTMLDivElement>(null);
  const tableId = useId();
  const selectionGroupName = `shin-table-selection-${tableId}`;
  const resolvedVirtualRowHeight = virtualRowHeight ?? SHIN_TABLE_ROW_HEIGHTS[density];

  const sortAnnouncement = useSortAnnouncement({
    sortDescriptors,
    visibleColumns,
    labels,
  });

  // Row expansion is unavailable in virtualized mode (windowed rows have no stable detail slot).
  const hasExpander = Boolean(renderExpandedRow) && !virtualized;

  // Detail rows stay mounted one exit window after collapse (grid-rows exit).
  const [closingRowIds, setClosingRowIds] = useState<ReadonlySet<string | number>>(new Set());
  const expandCloseTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const scheduleExpandClose = useCallback((rowId: string | number) => {
    setClosingRowIds((prev) => new Set(prev).add(rowId));
    const timer = setTimeout(() => {
      expandCloseTimersRef.current.delete(timer);
      setClosingRowIds((prev) => {
        if (!prev.has(rowId)) return prev;
        const next = new Set(prev);
        next.delete(rowId);
        return next;
      });
    }, EXPAND_CLOSE_WINDOW_MS);
    expandCloseTimersRef.current.add(timer);
  }, []);

  const handleToggleExpand = useCallback(
    (rowId: string | number) => {
      if (isExpanded(rowId)) {
        scheduleExpandClose(rowId);
      }
      toggleRowExpanded(rowId);
    },
    [isExpanded, scheduleExpandClose, toggleRowExpanded],
  );
  useEffect(() => {
    const timers = expandCloseTimersRef.current;
    return () => {
      timers.forEach((timer) => {
        clearTimeout(timer);
      });
      timers.clear();
    };
  }, []);

  const tableWrapperRef = useSortFlip({
    animateSort,
    virtualized,
    reducedMotion,
    sortDescriptors,
    debouncedFilter,
    expandedKeys,
    closingRowIds,
    rows: paginatedData,
  });
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (virtualized && renderExpandedRow) {
      console.warn(
        "[ShinUI] renderExpandedRow is not supported with virtualized DataTable; row expansion is disabled.",
      );
    }
    if (!virtualized && !pageSize && sortedData.length > 1000) {
      console.warn(
        `[ShinUI] DataTable received ${sortedData.length} rows without \`virtualized\` or \`pageSize\`; consider enabling virtualization for large datasets.`,
      );
    }
    if (!getRowId && (selectionMode !== "none" || renderExpandedRow || animateSort)) {
      const hasUnstableId = data.some(
        (row) =>
          !("id" in row && (typeof row.id === "string" || typeof row.id === "number")) &&
          !("key" in row && (typeof row.key === "string" || typeof row.key === "number")),
      );
      if (hasUnstableId) {
        console.warn(
          "[ShinUI] DataTable is falling back to row indexes. Pass `getRowId` (or `id`/`key` on every row) so selection stays stable when sorting/filtering.",
        );
      }
    }
  }, [
    virtualized,
    renderExpandedRow,
    pageSize,
    sortedData.length,
    getRowId,
    data,
    selectionMode,
    animateSort,
  ]);

  const columnSpan =
    visibleColumns.length + (selectionMode !== "none" ? 1 : 0) + (hasExpander ? 1 : 0);

  // Detail rows are real <tr> elements; include them in the table's row count
  // and in each row's `aria-rowindex` so expanding a row does not shift the
  // announced position of every row below it.
  const { rowAriaIndex, detailRowCount } = useMemo(() => {
    const byId = new Map<string | number, { row: number; detail?: number }>();
    if (!hasExpander) {
      return { rowAriaIndex: byId, detailRowCount: 0 };
    }

    let cursor = 2; // Row 1 is the header row.
    let details = 0;
    for (const [index, row] of sortedData.entries()) {
      const id = extractRowId(row, index);
      byId.set(id, { row: cursor });
      cursor += 1;
      if (isExpanded(id) || closingRowIds.has(id)) {
        const entry = byId.get(id);
        if (entry) entry.detail = cursor;
        cursor += 1;
        details += 1;
      }
    }
    return { rowAriaIndex: byId, detailRowCount: details };
  }, [closingRowIds, extractRowId, hasExpander, isExpanded, sortedData]);

  return (
    <div
      ref={tableWrapperRef}
      className={cn("shin-data-table-wrapper", className)}
      data-resizing={resizingColumnId ? "true" : undefined}
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="shin-sr-text">
        {sortAnnouncement}
      </div>
      {(enableFiltering || enableColumnVisibility || toolbarActions !== undefined) && (
        <DataTableToolbar
          filter={
            enableFiltering
              ? {
                  value: filterText,
                  onChange: (value) => {
                    setFilterText(value);
                    setCurrentPage(1);
                  },
                  placeholder: filterPlaceholder,
                  label: filterLabel ?? labels?.filter ?? "Filter table",
                }
              : undefined
          }
          resultCount={
            enableFiltering
              ? (labels?.results?.(sortedData.length) ??
                `${sortedData.length} ${sortedData.length === 1 ? "result" : "results"}`)
              : undefined
          }
          actions={
            <>
              {toolbarActions}
              {enableColumnVisibility && (
                <DataTableColumnToggle
                  columns={columns}
                  hiddenColumns={hiddenColumns}
                  onToggleColumn={toggleColumn}
                  label={labels?.columns ?? "Columns"}
                />
              )}
            </>
          }
        />
      )}

      {/* Main Table */}
      <Table
        density={density}
        aria-rowcount={sortedData.length + 1 + detailRowCount}
        aria-colcount={columnSpan}
        stickyHeader={stickyHeader || virtualized}
        fixed={enableColumnResizing || virtualized || hasStickyColumns}
        data-animate-sort={animateSort && !virtualized ? "true" : undefined}
        containerClassName={virtualized ? "shin-table-virtual-container" : undefined}
        containerStyle={virtualized ? { maxHeight: virtualHeight, overflowY: "auto" } : undefined}
        containerRef={virtualized ? virtualContainerRef : undefined}
        containerProps={
          virtualized
            ? {
                tabIndex: 0,
                role: "region",
                "aria-label": labels?.scrollableTable ?? "Scrollable table",
              }
            : undefined
        }
      >
        {caption ? <TableCaption>{caption}</TableCaption> : null}
        <TableHeader>
          <TableRow>
            {hasExpander && (
              <TableHead
                className="shin-table-expander-cell"
                aria-label={labels?.rowDetails ?? "Row details"}
              />
            )}

            {/* Selection Checkbox Header */}
            {selectionMode === "multiple" && (
              <TableHead className="shin-table-selection-cell">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isSomeSelected;
                  }}
                  onChange={handleSelectAll}
                  aria-label={
                    pageSize
                      ? (labels?.selectAllOnPage ?? "Select all rows on this page")
                      : (labels?.selectAll ?? "Select all rows")
                  }
                />
              </TableHead>
            )}
            {selectionMode === "single" && <TableHead className="shin-table-selection-cell" />}

            {/* Column Headers */}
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
              const currentWidth =
                columnWidths.get(column.id) ?? column.width ?? DEFAULT_COLUMN_WIDTH;

              const headerContext: HeaderContext<TData> = {
                column,
                isSorted,
                sortDirection,
              };

              const headerContent =
                typeof column.header === "function" ? column.header(headerContext) : column.header;

              const offset = stickyOffsets.get(column.id);
              const style: CSSProperties = {
                width:
                  column.width !== undefined ||
                  columnWidths.has(column.id) ||
                  column.sticky !== undefined
                    ? `${currentWidth}px`
                    : undefined,
                textAlign: column.align ?? "left",
              };
              if (offset?.start !== undefined) style.insetInlineStart = `${offset.start}px`;
              if (offset?.end !== undefined) style.insetInlineEnd = `${offset.end}px`;

              return (
                <TableHead
                  key={column.id}
                  sticky={column.sticky}
                  style={style}
                  aria-sort={
                    isSorted ? (sortDirection === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  <div className="shin-table-head-content" data-align={column.align ?? "left"}>
                    {isSortable ? (
                      <DataTableSortTrigger
                        headerContent={headerContent}
                        isSorted={isSorted}
                        sortDirection={sortDirection}
                        sortPriority={sortPriority}
                        onClick={(e) => {
                          handleSortClick(column.id, e.shiftKey);
                          if (pageSize && !virtualized) setCurrentPage(1);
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

                  {/* Resizing Handle */}
                  {enableColumnResizing && (column.enableResizing ?? true) && (
                    <DataTableResizeHandle
                      label={
                        labels?.resizeColumn?.(
                          typeof column.header === "string" ? column.header : column.id,
                        ) ??
                        `Resize column ${
                          typeof column.header === "string" ? column.header : column.id
                        }`
                      }
                      width={currentWidth}
                      minWidth={column.minWidth ?? 60}
                      maxWidth={column.maxWidth ?? 800}
                      active={resizingColumnId === column.id}
                      onPointerDown={(e) => handleResizePointerDown(e, column.id, currentWidth)}
                      onPointerMove={handleResizePointerMove}
                      onPointerUp={handleResizePointerUp}
                      onPointerCancel={handleResizePointerCancel}
                      onKeyDown={(e) => handleResizeKeyDown(e, column.id, currentWidth)}
                      onDoubleClick={(e) =>
                        handleResizeDoubleClick(column.id, e.currentTarget.closest("th"))
                      }
                    />
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {sortedData.length === 0 ? (
            loading ? (
              Array.from({ length: 5 }, (_, rowIdx) => (
                <TableRow key={`skeleton-${rowIdx}`} aria-hidden="true">
                  {hasExpander && <TableCell className="shin-table-expander-cell" />}
                  {selectionMode !== "none" && <TableCell className="shin-table-selection-cell" />}
                  {visibleColumns.map((column, colIdx) => {
                    const widths = ["70%", "85%", "55%", "65%", "80%"] as const;
                    return (
                      <TableCell key={column.id} className="shin-table-skeleton-cell">
                        <Skeleton
                          animation="pulse"
                          height="0.875rem"
                          width={widths[(rowIdx + colIdx) % widths.length] ?? "70%"}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columnSpan} className="shin-table-empty-cell">
                  {emptyContent}
                </TableCell>
              </TableRow>
            )
          ) : virtualized ? (
            <VirtualizedTableBody
              sortedData={sortedData}
              columns={visibleColumns}
              selectionMode={selectionMode}
              selectionGroupName={selectionGroupName}
              selectedKeys={selectedKeys}
              extractRowId={extractRowId}
              handleSelectRow={handleSelectRow}
              getCellValue={getCellValue}
              virtualRowHeight={resolvedVirtualRowHeight}
              virtualContainerRef={virtualContainerRef}
              labels={labels}
              stickyOffsets={stickyOffsets}
            />
          ) : (
            /* Standard / Paginated Rows */
            paginatedData.map((row, index) => {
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
                    columns={visibleColumns}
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
                    onToggleExpand={handleToggleExpand}
                    labels={labels}
                    stickyOffsets={stickyOffsets}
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
            })
          )}
        </TableBody>
      </Table>

      {/* Pagination Controls */}
      {pageSize && !virtualized && totalPages > 1 && (
        <DataTablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          density={density}
          labels={labels}
          pageStatus={
            labels?.pageStatus?.(currentPage, totalPages, sortedData.length) ??
            `Page ${currentPage} of ${totalPages} (${sortedData.length} results)`
          }
          setCurrentPage={setCurrentPage}
        />
      )}
    </div>
  );
}

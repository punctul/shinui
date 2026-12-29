"use client";

import { useReducedMotion } from "@punctul/primitives/sensors";
import { cn } from "@punctul/shared/style";
import { SHIN_TABLE_ROW_HEIGHTS } from "@punctul/tokens";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import { Skeleton } from "../skeleton";
import type { DataTableProps } from "./data-table-types";
import { useDataTable } from "./hooks/use-data-table";
import { useRowExpandClose } from "./hooks/use-row-expand-close";
import { useSortAnnouncement } from "./hooks/use-sort-announcement";
import { useSortFlip } from "./hooks/use-sort-flip";
import { DataTableColumnToggle } from "./parts/DataTableColumnToggle";
import { DataTableHeader } from "./parts/DataTableHeader";
import {
  DataTablePagination,
  isPositivePageSize,
  normalizePageSizeOptions,
} from "./parts/DataTablePagination";
import { DataTableRow } from "./parts/DataTableRow";
import { DataTableToolbar } from "./parts/DataTableToolbar";
import { VirtualizedTableBody } from "./parts/VirtualizedTableBody";
import { Table, TableBody, TableCaption, TableCell, TableRow } from "./Table";
import { getStickyColumnOffsets } from "./utils/sticky-offsets";

/** Exit window for the expanded detail row: grid-rows transition + buffer. */
const EXPAND_CLOSE_WINDOW_MS = 400;

export function DataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  columnsKey,
  density = "compact",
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
  defaultPageSize,
  pageSizeOptions,
  onPageSizeChange,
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

  const normalizedPageSizeOptions = useMemo(
    () => normalizePageSizeOptions(pageSizeOptions),
    [pageSizeOptions],
  );
  const [uncontrolledPageSize, setUncontrolledPageSize] = useState(() => {
    if (isPositivePageSize(defaultPageSize)) return defaultPageSize;
    return normalizedPageSizeOptions[0] ?? 25;
  });
  const paginationEnabled =
    !virtualized &&
    (isPositivePageSize(pageSize) ||
      isPositivePageSize(defaultPageSize) ||
      normalizedPageSizeOptions.length > 0);
  const effectivePageSize = paginationEnabled
    ? isPositivePageSize(pageSize)
      ? pageSize
      : uncontrolledPageSize
    : undefined;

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
    pageSize: effectivePageSize,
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

  const hasExpander = Boolean(renderExpandedRow) && !virtualized;
  const hasStickyStartColumn = visibleColumns.some((column) => column.sticky === "start");
  const expanderStickyOffset = hasExpander && hasStickyStartColumn ? 0 : undefined;
  const expanderWidth = hasExpander ? 36 : 0;
  const selectionStickyOffset =
    selectionMode !== "none" && hasStickyStartColumn ? expanderWidth : undefined;
  const selectionWidth = selectionMode !== "none" ? 44 : 0;
  const initialStartOffset = hasStickyStartColumn ? expanderWidth + selectionWidth : 0;

  const stickyOffsets = useMemo(
    () => getStickyColumnOffsets(visibleColumns, columnWidths, initialStartOffset),
    [visibleColumns, columnWidths, initialStartOffset],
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

  // Detail rows stay mounted one exit window after collapse (grid-rows exit).
  const { closingRowIds, handleToggleExpand } = useRowExpandClose(
    isExpanded,
    toggleRowExpanded,
    EXPAND_CLOSE_WINDOW_MS,
  );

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
    if (!virtualized && !effectivePageSize && sortedData.length > 1000) {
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
    effectivePageSize,
    sortedData.length,
    getRowId,
    data,
    selectionMode,
    animateSort,
  ]);

  const handlePageSizeChange = (nextPageSize: number) => {
    if (!isPositivePageSize(nextPageSize)) return;
    onPageSizeChange?.(nextPageSize);
    if (!isPositivePageSize(pageSize)) setUncontrolledPageSize(nextPageSize);
    setCurrentPage(1);
  };

  const columnSpan =
    visibleColumns.length + (selectionMode !== "none" ? 1 : 0) + (hasExpander ? 1 : 0);

  // Detail rows are real <tr> elements; include them in the table's row count
  // and in each row's `aria-rowindex` so expanding a row does not shift the
  // announced position of every row below it.
  const { rowAriaIndex, detailRowCount } = useMemo(() => {
    const byId = new Map<string | number, { row: number; detail?: number }>();
    if (!hasExpander || (expandedKeys.size === 0 && closingRowIds.size === 0)) {
      return { rowAriaIndex: byId, detailRowCount: 0 };
    }

    const pageStart = rowIndexBase;
    const pageEnd = virtualized ? 0 : rowIndexBase + paginatedData.length;
    let cursor = 2; // Row 1 is the header row.
    let details = 0;
    for (const [index, row] of sortedData.entries()) {
      const id = extractRowId(row, index);
      const isRowExpanded = isExpanded(id) || closingRowIds.has(id);
      const shouldRecord = !virtualized && index >= pageStart && index < pageEnd;
      if (shouldRecord && (details > 0 || isRowExpanded)) {
        byId.set(id, isRowExpanded ? { row: cursor, detail: cursor + 1 } : { row: cursor });
      }
      cursor += 1;
      if (isRowExpanded) {
        cursor += 1;
        details += 1;
      }
    }
    return { rowAriaIndex: byId, detailRowCount: details };
  }, [
    closingRowIds,
    expandedKeys.size,
    extractRowId,
    hasExpander,
    isExpanded,
    paginatedData.length,
    rowIndexBase,
    sortedData,
    virtualized,
  ]);

  return (
    <div
      ref={tableWrapperRef}
      className={cn("shin-data-table-wrapper", className)}
      data-resizing={resizingColumnId ? "true" : undefined}
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="shin-sr-text">
        {loading ? (labels?.loading ?? "Loading data...") : sortAnnouncement}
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
        aria-busy={loading || undefined}
        stickyHeader={stickyHeader || virtualized}
        fixed={enableColumnResizing || virtualized || hasStickyColumns}
        data-animate-sort={animateSort && !virtualized ? "true" : undefined}
        data-loading={loading && sortedData.length > 0 ? "true" : undefined}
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
        <DataTableHeader
          visibleColumns={visibleColumns}
          hasExpander={hasExpander}
          selectionMode={selectionMode}
          expanderStickyOffset={expanderStickyOffset}
          selectionStickyOffset={selectionStickyOffset}
          sortedCount={sortedData.length}
          isAllSelected={isAllSelected}
          isSomeSelected={isSomeSelected}
          onSelectAll={handleSelectAll}
          pageSize={effectivePageSize}
          virtualized={virtualized}
          enableSorting={enableSorting}
          sortDescriptors={sortDescriptors}
          onSortClick={handleSortClick}
          onResetPage={() => setCurrentPage(1)}
          columnWidths={columnWidths}
          stickyOffsets={stickyOffsets}
          enableColumnResizing={enableColumnResizing}
          resizingColumnId={resizingColumnId}
          onResizePointerDown={handleResizePointerDown}
          onResizePointerMove={handleResizePointerMove}
          onResizePointerUp={handleResizePointerUp}
          onResizePointerCancel={handleResizePointerCancel}
          onResizeKeyDown={handleResizeKeyDown}
          onResizeDoubleClick={handleResizeDoubleClick}
          labels={labels}
        />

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
              selectionStickyOffset={selectionStickyOffset}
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
            })
          )}
        </TableBody>
      </Table>

      {/* Pagination Controls */}
      {effectivePageSize !== undefined &&
        (totalPages > 1 || normalizedPageSizeOptions.length > 0) && (
          <DataTablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={effectivePageSize}
            pageSizeOptions={normalizedPageSizeOptions}
            density={density}
            labels={labels}
            pageStatus={
              labels?.pageStatus?.(currentPage, totalPages, sortedData.length) ??
              `Page ${currentPage} of ${totalPages} (${sortedData.length} results)`
            }
            setCurrentPage={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
    </div>
  );
}

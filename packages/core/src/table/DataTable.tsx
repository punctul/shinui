"use client";

import { useReducedMotion } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { SHIN_TABLE_ROW_HEIGHTS } from "@punctul/tokens";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Alert } from "../alert";
import { Button } from "../button";
import type { DataTableProps } from "./data-table-types";
import { useDataTable } from "./hooks/use-data-table";
import { useRowAriaIndex } from "./hooks/use-row-aria-index";
import { useRowExpandClose } from "./hooks/use-row-expand-close";
import { useSortAnnouncement } from "./hooks/use-sort-announcement";
import { useSortFlip } from "./hooks/use-sort-flip";
import { DataTableColumnToggle } from "./parts/DataTableColumnToggle";
import { DataTableEmptyRows } from "./parts/DataTableEmptyRows";
import { DataTableGroupRow } from "./parts/DataTableGroupRow";
import { DataTableHeader } from "./parts/DataTableHeader";
import { DataTablePageRows } from "./parts/DataTablePageRows";
import {
  DataTablePagination,
  isPositivePageSize,
  normalizePageSizeOptions,
} from "./parts/DataTablePagination";
import { DataTableRow } from "./parts/DataTableRow";
import { DataTableToolbar } from "./parts/DataTableToolbar";
import { VirtualizedTableBody } from "./parts/VirtualizedTableBody";
import { Table, TableBody, TableCaption } from "./Table";
import { getColumnLabel, groupRows } from "./utils/group-rows";
import { getStickyColumnOffsets, getTableMinWidth } from "./utils/sticky-offsets";

/** Exit window for the expanded detail row: grid-rows transition + buffer. */
const EXPAND_CLOSE_WINDOW_MS = 400;

export function DataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  columnsKey,
  rowCount,
  groupBy,
  collapsedGroups: controlledCollapsedGroups,
  defaultCollapsedGroups,
  onCollapsedGroupsChange,
  error,
  onRetry,
  dataOffset = 0,
  onVisibleRangeChange,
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
  // Totals of one server page would be wrong, so server mode is never grouped.
  const groupKey = rowCount === undefined ? (groupBy?.join("\u0000") ?? "") : "";
  const groupColumns = useMemo(
    () =>
      groupKey
        .split("\u0000")
        .map((id) => columns.find((column) => column.id === id))
        .filter((column) => column !== undefined),
    [groupKey, columns],
  );
  const grouped = groupColumns.length > 0;
  const [collapsedGroups, setCollapsedGroups] = useControllableState<ReadonlySet<string>>({
    value: controlledCollapsedGroups,
    defaultValue: defaultCollapsedGroups ?? new Set<string>(),
    onChange: onCollapsedGroupsChange,
  });
  const toggleGroup = (key: string) => {
    setCollapsedGroups((previous) => {
      const next = new Set(previous);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  };

  const paginationEnabled =
    !grouped &&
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
    rowCount,
    dataOffset,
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

  const totalRows = rowCount ?? sortedData.length;
  // Virtualized server mode holds a window of rows, so "select all" cannot mean all.
  const windowed = virtualized && rowCount !== undefined;
  const headerSelectionMode = windowed && selectionMode === "multiple" ? "single" : selectionMode;

  const entries = useMemo(
    () =>
      grouped
        ? groupRows(sortedData, groupColumns, columns, collapsedGroups, getCellValue)
        : undefined,
    [grouped, sortedData, groupColumns, columns, collapsedGroups, getCellValue],
  );

  const hasExpander = Boolean(renderExpandedRow) && !virtualized && !grouped;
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

  // A new sort or search is a new result set: keeping the old offset would load its middle.
  const resultKey = `${sortDescriptors.map((s) => `${s.columnId}:${s.direction}`).join()}|${filterText}`;
  const previousResultKeyRef = useRef(resultKey);
  useEffect(() => {
    if (previousResultKeyRef.current === resultKey) return;
    previousResultKeyRef.current = resultKey;
    if (windowed && virtualContainerRef.current) virtualContainerRef.current.scrollTop = 0;
  }, [resultKey, windowed]);

  const hasError = error !== undefined && error !== null && error !== false;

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
    animateSort: animateSort && !grouped,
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
    if (rowCount !== undefined && groupBy?.length) {
      console.warn(
        "[ShinUI] DataTable ignores groupBy in server mode (rowCount): totals of one page would be wrong.",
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
    rowCount,
    groupBy?.length,
  ]);

  const handlePageSizeChange = (nextPageSize: number) => {
    if (!isPositivePageSize(nextPageSize)) return;
    onPageSizeChange?.(nextPageSize);
    if (!isPositivePageSize(pageSize)) setUncontrolledPageSize(nextPageSize);
    setCurrentPage(1);
  };

  const columnSpan =
    visibleColumns.length + (selectionMode !== "none" ? 1 : 0) + (hasExpander ? 1 : 0);

  const { rowAriaIndex, detailRowCount } = useRowAriaIndex({
    hasExpander,
    virtualized,
    rowCount,
    rowIndexBase,
    pageLength: paginatedData.length,
    sortedData,
    expandedKeys,
    closingRowIds,
    extractRowId,
    isExpanded,
  });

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
              ? (labels?.results?.(totalRows) ??
                `${totalRows} ${totalRows === 1 ? "result" : "results"}`)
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

      {hasError && (
        <Alert
          color="danger"
          density="compact"
          live
          endSlot={
            onRetry && (
              <Button variant="outline" density="compact" onClick={onRetry}>
                {labels?.retry ?? "Retry"}
              </Button>
            )
          }
        >
          {error}
        </Alert>
      )}

      {/* Main Table */}
      <Table
        density={density}
        aria-rowcount={(entries?.length ?? totalRows) + 1 + detailRowCount}
        aria-colcount={columnSpan}
        aria-busy={loading || undefined}
        stickyHeader={stickyHeader || virtualized}
        fixed={enableColumnResizing || virtualized || hasStickyColumns}
        data-animate-sort={animateSort && !virtualized ? "true" : undefined}
        data-loading={loading && sortedData.length > 0 ? "true" : undefined}
        containerClassName={virtualized ? "shin-table-virtual-container" : undefined}
        containerStyle={virtualized ? { maxHeight: virtualHeight, overflowY: "auto" } : undefined}
        containerRef={virtualized ? virtualContainerRef : undefined}
        style={
          virtualized
            ? { minWidth: getTableMinWidth(visibleColumns, columnWidths, selectionWidth) }
            : undefined
        }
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
          selectionMode={headerSelectionMode}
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
          {(windowed ? totalRows : sortedData.length) === 0 ? (
            <DataTableEmptyRows
              hasError={hasError}
              loading={loading}
              columns={visibleColumns}
              columnSpan={columnSpan}
              hasExpander={hasExpander}
              hasSelection={selectionMode !== "none"}
              emptyContent={emptyContent}
            />
          ) : virtualized ? (
            <VirtualizedTableBody
              sortedData={sortedData}
              rowCount={windowed ? totalRows : sortedData.length}
              dataOffset={windowed ? dataOffset : 0}
              onVisibleRangeChange={onVisibleRangeChange}
              entries={entries}
              onToggleGroup={toggleGroup}
              allColumns={columns}
              placeholderHeight={SHIN_TABLE_ROW_HEIGHTS[density]}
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
          ) : entries ? (
            entries.map((entry, position) =>
              entry.type === "group" ? (
                <DataTableGroupRow
                  key={entry.key}
                  group={entry}
                  columns={visibleColumns}
                  columnLabel={getColumnLabel(columns, entry.columnId)}
                  selectionMode={selectionMode}
                  onToggle={toggleGroup}
                  rowIndex={position + 2}
                  labels={labels}
                  stickyOffsets={stickyOffsets}
                />
              ) : (
                <DataTableRow
                  key={extractRowId(entry.row, entry.index)}
                  row={entry.row}
                  index={entry.index}
                  rowIndex={position + 2}
                  columns={visibleColumns}
                  selectionMode={selectionMode}
                  selectionGroupName={selectionGroupName}
                  selected={selectedKeys.has(extractRowId(entry.row, entry.index))}
                  extractRowId={extractRowId}
                  handleSelectRow={handleSelectRow}
                  getCellValue={getCellValue}
                  labels={labels}
                  stickyOffsets={stickyOffsets}
                  selectionStickyOffset={selectionStickyOffset}
                />
              ),
            )
          ) : (
            <DataTablePageRows
              rows={paginatedData}
              rowIndexBase={rowIndexBase}
              rowAriaIndex={rowAriaIndex}
              columns={visibleColumns}
              columnSpan={columnSpan}
              selectionMode={selectionMode}
              selectionGroupName={selectionGroupName}
              selectedKeys={selectedKeys}
              tableId={tableId}
              extractRowId={extractRowId}
              handleSelectRow={handleSelectRow}
              getCellValue={getCellValue}
              hasExpander={hasExpander}
              canExpandRow={canExpandRow}
              isExpanded={isExpanded}
              closingRowIds={closingRowIds}
              onToggleExpand={handleToggleExpand}
              renderExpandedRow={renderExpandedRow}
              labels={labels}
              stickyOffsets={stickyOffsets}
              expanderStickyOffset={expanderStickyOffset}
              selectionStickyOffset={selectionStickyOffset}
            />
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
              labels?.pageStatus?.(currentPage, totalPages, totalRows) ??
              `Page ${currentPage} of ${totalPages} (${totalRows} results)`
            }
            setCurrentPage={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
    </div>
  );
}

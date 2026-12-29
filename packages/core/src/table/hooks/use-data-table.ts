"use client";

import { useCallback, useMemo, useRef } from "react";
import type { ColumnDef } from "../table-types";
import type { UseDataTableOptions, UseDataTableReturn } from "../use-data-table-types";
import { useTableColumnResizing } from "./use-table-column-resizing";
import { useTableColumnVisibility } from "./use-table-column-visibility";
import { useTableExpansion } from "./use-table-expansion";
import { useTableFiltering } from "./use-table-filtering";
import { useTablePagination } from "./use-table-pagination";
import { useTableSelection } from "./use-table-selection";
import { useTableSorting } from "./use-table-sorting";

/**
 * Headless Data Table Logic Engine.
 * Manages sorting, filtering, row selection, pagination, and column resizing.
 */
export function useDataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  columnsKey,
  rowCount,
  dataOffset = 0,
  enableSorting = true,
  enableFiltering = false,
  selectionMode = "none",
  selectedKeys: controlledSelectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  getRowId,
  pageSize,
  virtualized = false,
  filterDebounceMs = 250,
  defaultSortDescriptors = [],
  sortDescriptors: controlledSortDescriptors,
  onSortChange,
  filterText: controlledFilterText,
  onFilterChange,
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  hiddenColumns: controlledHiddenColumns,
  defaultHiddenColumns,
  onHiddenColumnsChange,
  expandedKeys: controlledExpandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  getRowCanExpand,
  columnWidths: controlledColumnWidths,
  defaultColumnWidths,
  onColumnWidthsChange,
}: UseDataTableOptions<TData>): UseDataTableReturn<TData> {
  // Stable signature of the column shape so inline `columns={[...]}` props do
  // not invalidate the filter/sort pipelines on every parent render. Accessor
  // function source text is part of the signature, so changing behaviour still
  // invalidates the memo.
  const columnsRef = useRef(columns);
  columnsRef.current = columns;
  const columnsSignature = useMemo(() => {
    const base = columns
      .map((c) =>
        [
          c.id,
          c.accessorKey === undefined ? "" : String(c.accessorKey),
          c.width ?? "",
          c.minWidth ?? "",
          c.maxWidth ?? "",
          c.resizeMode ?? "",
          c.sticky ?? "",
          c.align ?? "",
          c.numeric ? "1" : "",
          c.enableSorting === undefined ? "" : String(c.enableSorting),
          c.enableResizing === undefined ? "" : String(c.enableResizing),
          c.accessorFn ? String(c.accessorFn) : "",
          typeof c.header === "string"
            ? c.header
            : typeof c.header === "function"
              ? String(c.header)
              : "",
          c.cell ? String(c.cell) : "",
        ].join("\u0000"),
      )
      .join("\u0001");
    // `columnsKey` is the escape hatch for accessors that capture new values
    // without changing their source text.
    return columnsKey === undefined ? base : `${columnsKey}\u0002${base}`;
  }, [columns, columnsKey]);

  const serverMode = rowCount !== undefined;

  // Fallback ids come from the row's place in `data`, not on screen, so selection
  // and expansion stay on the same row after sorting or filtering. Built lazily:
  // rows with an `id`/`key` never pay for it.
  const getSourceIndex = useMemo(() => {
    let indexes: Map<TData, number | null> | undefined;
    return (row: TData) => {
      if (!indexes) {
        indexes = new Map();
        for (let i = 0; i < data.length; i += 1) {
          const item = data[i]!;
          indexes.set(item, indexes.has(item) ? null : i);
        }
      }
      return indexes.get(row) ?? undefined;
    };
  }, [data]);

  // Extract cell value helper
  const getCellValue = useCallback((row: TData, column: ColumnDef<TData>): unknown => {
    if (column.accessorFn) return column.accessorFn(row);
    if (column.accessorKey) return row[column.accessorKey];
    return undefined;
  }, []);

  const columnVisibility = useTableColumnVisibility({
    columns,
    hiddenColumns: controlledHiddenColumns,
    defaultHiddenColumns,
    onHiddenColumnsChange,
  });

  const filtering = useTableFiltering({
    data,
    columnsRef,
    columnsSignature,
    hiddenColumns: columnVisibility.hiddenColumns,
    getCellValue,
    enableFiltering: enableFiltering && !serverMode,
    filterDebounceMs,
    filterText: controlledFilterText,
    onFilterChange,
  });

  const sorting = useTableSorting({
    rows: filtering.filteredData,
    columnsRef,
    columnsSignature,
    sortDescriptors: controlledSortDescriptors,
    defaultSortDescriptors,
    onSortChange,
    getCellValue,
    enableSorting,
    manual: serverMode,
  });

  const pagination = useTablePagination({
    rows: sorting.sortedData,
    rowCount,
    pageSize,
    virtualized,
    page: controlledPage,
    defaultPage,
    onPageChange,
  });

  // In server mode `data` starts mid-set, so positions are shifted to stay unique per page.
  const sourceOffset = serverMode ? (virtualized ? dataOffset : pagination.rowIndexBase) : 0;

  // Helper to extract row key
  const extractRowId = useCallback(
    (row: TData, index: number): string | number => {
      if (getRowId) return getRowId(row, index);
      if ("id" in row && (typeof row.id === "string" || typeof row.id === "number")) {
        return row.id;
      }
      if ("key" in row && (typeof row.key === "string" || typeof row.key === "number")) {
        return row.key;
      }
      const sourceIndex = getSourceIndex(row);
      return sourceIndex === undefined ? index : sourceIndex + sourceOffset;
    },
    [getRowId, getSourceIndex, sourceOffset],
  );

  const selection = useTableSelection({
    selectionMode,
    selectedKeys: controlledSelectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    rows: pagination.pageRows,
    rowIndexBase: pagination.rowIndexBase,
    extractRowId,
  });

  const rowExpansion = useTableExpansion({
    expandedKeys: controlledExpandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
    getRowCanExpand,
  });

  const columnResizing = useTableColumnResizing({
    columns,
    columnsRef,
    columnsSignature,
    columnMap: sorting.columnMap,
    columnWidths: controlledColumnWidths,
    defaultColumnWidths,
    onColumnWidthsChange,
  });

  return {
    rows: pagination.pageRows,
    rawRows: sorting.sortedData,
    totalRows: rowCount ?? filtering.filteredData.length,
    columns,
    selection: {
      selectedKeys: selection.selectedKeys,
      setSelectedKeys: selection.setSelectedKeys,
      handleSelectRow: selection.handleSelectRow,
      handleSelectAll: selection.handleSelectAll,
      isAllSelected: selection.isAllSelected,
      isSomeSelected: selection.isSomeSelected,
      isSelected: selection.isSelected,
    },
    sorting: {
      sortDescriptors: sorting.sortDescriptors,
      setSortDescriptors: sorting.setSortDescriptors,
      handleSortClick: sorting.handleSortClick,
    },
    filtering: {
      filterText: filtering.filterText,
      setFilterText: filtering.setFilterText,
      debouncedFilter: filtering.debouncedFilter,
    },
    pagination: {
      currentPage: pagination.currentPage,
      totalPages: pagination.totalPages,
      setCurrentPage: pagination.setCurrentPage,
      pageSize: pagination.pageSize,
      rowIndexBase: pagination.rowIndexBase,
    },
    columnResizing: {
      columnWidths: columnResizing.columnWidths,
      setColumnWidths: columnResizing.setColumnWidths,
      resizingColumnId: columnResizing.resizingColumnId,
      handleResizePointerDown: columnResizing.handleResizePointerDown,
      handleResizePointerMove: columnResizing.handleResizePointerMove,
      handleResizePointerUp: columnResizing.handleResizePointerUp,
      handleResizePointerCancel: columnResizing.handleResizePointerCancel,
      handleResizeKeyDown: columnResizing.handleResizeKeyDown,
      handleResizeDoubleClick: columnResizing.handleResizeDoubleClick,
    },
    columnVisibility: {
      hiddenColumns: columnVisibility.hiddenColumns,
      setHiddenColumns: columnVisibility.setHiddenColumns,
      visibleColumns: columnVisibility.visibleColumns,
      isColumnVisible: columnVisibility.isColumnVisible,
      toggleColumn: columnVisibility.toggleColumn,
    },
    rowExpansion: {
      expandedKeys: rowExpansion.expandedKeys,
      setExpandedKeys: rowExpansion.setExpandedKeys,
      isExpanded: rowExpansion.isExpanded,
      toggleRowExpanded: rowExpansion.toggleRowExpanded,
      getRowCanExpand: rowExpansion.getRowCanExpand,
    },
    extractRowId,
    getCellValue,
  };
}

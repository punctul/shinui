import type {
  ChangeEvent,
  Dispatch,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  SetStateAction,
} from "react";
import type { ColumnDef, SelectionMode, SortDescriptor } from "./table-types";

export interface UseDataTableOptions<TData extends Record<string, unknown>> {
  /** Array of row data */
  data: readonly TData[];
  /** Column definitions */
  columns: ColumnDef<TData>[];
  /**
   * Total rows on the server. Passing it switches to server mode: `data` is the
   * current page, already sorted and filtered, and the table does neither itself.
   */
  rowCount?: number | undefined;
  /** Position of `data[0]` in the server's result when `virtualized` (default: 0). */
  dataOffset?: number | undefined;
  /**
   * Change this when a column's accessor captures new values (e.g. the field it
   * reads). Column source text alone cannot detect closure changes.
   */
  columnsKey?: string | number | undefined;
  /** Global sort enable switch (default: true) */
  enableSorting?: boolean | undefined;
  /** Global search filter bar (default: false) */
  enableFiltering?: boolean | undefined;
  /** Row selection mode (default: "none") */
  selectionMode?: SelectionMode | undefined;
  /** Controlled selected row keys */
  selectedKeys?: Set<string | number> | undefined;
  /** Default selected keys for uncontrolled mode */
  defaultSelectedKeys?: Set<string | number> | undefined;
  /** Callback fired on selection change */
  onSelectionChange?: ((keys: Set<string | number>) => void) | undefined;
  /** Unique key extractor per row (default uses row.id ?? row.key ?? the position in `data`) */
  getRowId?: ((row: TData, index: number) => string | number) | undefined;
  /** Enable row pagination with specific page size */
  pageSize?: number | undefined;
  /** Enable row virtualization (bypasses pagination slice) */
  virtualized?: boolean | undefined;
  /** Filter debounce delay in milliseconds (default: 250) */
  filterDebounceMs?: number | undefined;
  /** Default sort descriptors for uncontrolled sorting */
  defaultSortDescriptors?: SortDescriptor[] | undefined;
  /** Controlled sort descriptors */
  sortDescriptors?: SortDescriptor[] | undefined;
  /** Callback fired when sort descriptors change */
  onSortChange?: ((descriptors: SortDescriptor[]) => void) | undefined;
  /** Controlled search filter value */
  filterText?: string | undefined;
  /** Callback fired when the search filter changes */
  onFilterChange?: ((text: string) => void) | undefined;
  /** Controlled page number (1-based) */
  page?: number | undefined;
  /** Default page for uncontrolled pagination (default: 1) */
  defaultPage?: number | undefined;
  /** Callback fired when the page changes */
  onPageChange?: ((page: number) => void) | undefined;
  /** Controlled set of hidden column ids */
  hiddenColumns?: Set<string> | undefined;
  /** Default hidden column ids for uncontrolled mode */
  defaultHiddenColumns?: Set<string> | undefined;
  /** Callback fired when column visibility changes */
  onHiddenColumnsChange?: ((hidden: Set<string>) => void) | undefined;
  /** Controlled set of expanded row keys */
  expandedKeys?: Set<string | number> | undefined;
  /** Default expanded row keys for uncontrolled mode */
  defaultExpandedKeys?: Set<string | number> | undefined;
  /** Callback fired when the expanded rows change */
  onExpandedChange?: ((keys: Set<string | number>) => void) | undefined;
  /** Predicate deciding whether a row can expand (default: all rows) */
  getRowCanExpand?: ((row: TData, index: number) => boolean) | undefined;
  /** Controlled column widths (columnId -> px) */
  columnWidths?: Map<string, number> | undefined;
  /** Default column widths for uncontrolled mode (override declared widths) */
  defaultColumnWidths?: Map<string, number> | undefined;
  /** Callback fired when a drag/keyboard resize settles (rounded to whole px) */
  onColumnWidthsChange?: ((widths: Map<string, number>) => void) | undefined;
}

export interface UseDataTableReturn<TData extends Record<string, unknown>> {
  /** Processed rows (filtered, sorted, and paginated) */
  rows: readonly TData[];
  /** Processed rows before pagination slicing (useful for virtual scrolling or total metrics) */
  rawRows: readonly TData[];
  /** Total count of rows after filter */
  totalRows: number;
  /** Column definitions */
  columns: ColumnDef<TData>[];
  /** Row selection slice */
  selection: {
    selectedKeys: Set<string | number>;
    setSelectedKeys: (keys: Set<string | number>) => void;
    handleSelectRow: (rowId: string | number) => void;
    handleSelectAll: (e: ChangeEvent<HTMLInputElement>) => void;
    isAllSelected: boolean;
    isSomeSelected: boolean;
    isSelected: (rowId: string | number) => boolean;
  };
  /** Multi-column sort slice */
  sorting: {
    sortDescriptors: SortDescriptor[];
    setSortDescriptors: Dispatch<SetStateAction<SortDescriptor[]>>;
    handleSortClick: (columnId: string, isShiftPressed: boolean) => void;
  };
  /** Search filter slice */
  filtering: {
    filterText: string;
    setFilterText: (text: string) => void;
    debouncedFilter: string;
  };
  /** Pagination slice */
  pagination: {
    currentPage: number;
    totalPages: number;
    setCurrentPage: Dispatch<SetStateAction<number>>;
    pageSize?: number | undefined;
    /** Global index of the first row on the current page (0 when virtualized/unpaginated). */
    rowIndexBase: number;
  };
  /** Column resizing slice */
  columnResizing: {
    columnWidths: Map<string, number>;
    setColumnWidths: Dispatch<SetStateAction<Map<string, number>>>;
    /** Column currently being resized (drives `data-active` styling), or null. */
    resizingColumnId: string | null;
    handleResizePointerDown: (
      e: ReactPointerEvent<HTMLDivElement>,
      columnId: string,
      currentWidth: number,
    ) => void;
    handleResizePointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
    handleResizePointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
    handleResizePointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => void;
    /** Keyboard resizing for the focused separator (Arrow keys / Home / End). */
    handleResizeKeyDown: (
      e: ReactKeyboardEvent<HTMLDivElement>,
      columnId: string,
      currentWidth: number,
    ) => void;
    /**
     * Settles a column width on the resizer's double-click. `head` (the `th`
     * owning the handle) enables content measurement for `fit-content` columns;
     * without it the declared width is restored.
     */
    handleResizeDoubleClick: (columnId: string, head?: HTMLElement | null) => void;
  };
  /** Column visibility slice */
  columnVisibility: {
    hiddenColumns: Set<string>;
    setHiddenColumns: (next: Set<string> | ((prev: Set<string>) => Set<string>)) => void;
    visibleColumns: ColumnDef<TData>[];
    isColumnVisible: (columnId: string) => boolean;
    toggleColumn: (columnId: string) => void;
  };
  /** Row expansion slice */
  rowExpansion: {
    expandedKeys: Set<string | number>;
    setExpandedKeys: (
      next: Set<string | number> | ((prev: Set<string | number>) => Set<string | number>),
    ) => void;
    isExpanded: (rowId: string | number) => boolean;
    toggleRowExpanded: (rowId: string | number) => void;
    getRowCanExpand: (row: TData, index: number) => boolean;
  };
  /** Row ID extraction utility */
  extractRowId: (row: TData, index: number) => string | number;
  /** Cell value extraction utility */
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown;
}

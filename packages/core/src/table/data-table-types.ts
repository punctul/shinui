import type { ReactNode } from "react";
import type {
  ColumnDef,
  SelectionMode,
  SortDescriptor,
  TableDensity,
  TableRange,
} from "./table-types";

export interface DataTableLabels {
  /** Accessible name for the search input (default: "Filter table"). */
  filter?: string;
  /** Accessible name for the virtualized scroll region. */
  scrollableTable?: string;
  /** Column header label for the expander column. */
  rowDetails?: string;
  /** Label for the select-all checkbox (default: "Select all rows"). */
  selectAll?: string;
  /** Label for select-all when pagination is active. */
  selectAllOnPage?: string;
  /** Label for a single row's selection control. */
  selectRow?: (rowId: string | number) => string;
  /** Accessible name for a sortable column header. */
  sortBy?: (columnLabel: string) => string;
  /** Accessible name for a column resizer. */
  resizeColumn?: (columnId: string) => string;
  /** Label for the expand/collapse row control. */
  /** Text of a group row (default: `Column: value (count)`). */
  group?: (columnLabel: string, value: string, count: number) => string;
  expandRow?: string;
  /** Retry button in the error alert (default: "Retry"). */
  retry?: string;
  collapseRow?: string;
  /** Accessible name for the pagination nav (default: "Table pagination"). */
  tablePagination?: string;
  previousPage?: string;
  nextPage?: string;
  /** Accessible name for the rows-per-page selector (default: "Rows per page"). */
  rowsPerPage?: string;
  /** Accessible label for numbered page buttons (default: `Page ${page}`). */
  pageNumber?: (page: number) => string;
  /** Page status sentence shown in the pagination live region. */
  pageStatus?: (page: number, totalPages: number, resultCount: number) => string;
  /** Polite announcement when column sorting changes. */
  sortStatus?: (descriptors: SortDescriptor[]) => string;
  /** Result-count text in the toolbar. */
  results?: (count: number) => string;
  /** Column visibility trigger label (default: "Columns"). */
  columns?: string;
  /** Polite announcement when loading rows. */
  loading?: string;
}

export interface DataTableProps<TData extends Record<string, unknown>> {
  /** Array of row data */
  data: readonly TData[];
  /** Column definitions */
  columns: ColumnDef<TData>[];
  /**
   * Total rows on the server. Passing it switches to server mode: `data` is the
   * current page, already sorted and filtered, and the table does neither itself.
   */
  rowCount?: number;
  /**
   * Column ids to group rows by, outermost first. Grouping covers all rows, so it
   * turns pagination and row expansion off. Ignored in server mode.
   */
  groupBy?: readonly string[];
  /** Controlled set of collapsed group keys: each is a JSON array of grouped values. */
  collapsedGroups?: ReadonlySet<string>;
  /** Initially collapsed groups for uncontrolled mode. */
  defaultCollapsedGroups?: ReadonlySet<string>;
  /** Callback fired when a group is collapsed or expanded. */
  onCollapsedGroupsChange?: (collapsed: ReadonlySet<string>) => void;
  /** Shows this as an alert above the table, instead of skeletons or the empty message. */
  error?: ReactNode;
  /** Adds a retry button to the error alert. */
  onRetry?: () => void;
  /**
   * Position of `data[0]` in the server's result, for `virtualized` server mode
   * (default: 0). Rows outside `data` render as placeholders.
   */
  dataOffset?: number;
  /** Fired in `virtualized` mode when the rendered row range changes. */
  onVisibleRangeChange?: (range: TableRange) => void;
  /**
   * Change this when a column's accessor captures new values (e.g. the field it
   * reads). Column source text alone cannot detect closure changes.
   */
  columnsKey?: string | number;
  /** Visual row density scale (default: "compact") */
  density?: TableDensity;
  /** Fix header to top on vertical scroll (default: false) */
  stickyHeader?: boolean;
  /** Global sort enable switch (default: true) */
  enableSorting?: boolean;
  /** Global search filter bar (default: false) */
  enableFiltering?: boolean;
  /** Interactive drag-to-resize columns (default: false) */
  enableColumnResizing?: boolean;
  /** Row selection mode (default: "none") */
  selectionMode?: SelectionMode;
  /** Controlled selected row keys */
  selectedKeys?: Set<string | number>;
  /** Default selected keys for uncontrolled mode */
  defaultSelectedKeys?: Set<string | number>;
  /** Callback fired on selection change */
  onSelectionChange?: (keys: Set<string | number>) => void;
  /** Unique key extractor per row (default uses row.id ?? row.key ?? index) */
  getRowId?: (row: TData, index: number) => string | number;
  /** Controlled rows per page for client-side pagination */
  pageSize?: number;
  /**
   * Initial rows per page for uncontrolled pagination (also enables pagination
   * on its own). Defaults to the smallest `pageSizeOptions` entry, else 25.
   */
  defaultPageSize?: number;
  /**
   * Rows-per-page choices. Enables the built-in selector and enables pagination
   * even when `pageSize` is omitted (page size becomes uncontrolled).
   */
  pageSizeOptions?: readonly number[];
  /** Callback fired when the user picks a new page size */
  onPageSizeChange?: (pageSize: number) => void;
  /** Controlled sort descriptors */
  sortDescriptors?: SortDescriptor[];
  /** Default sort descriptors for uncontrolled sorting */
  defaultSortDescriptors?: SortDescriptor[];
  /** Callback fired when sort descriptors change */
  onSortChange?: (descriptors: SortDescriptor[]) => void;
  /** Controlled search filter value */
  filterText?: string;
  /** Callback fired when the search filter changes */
  onFilterChange?: (text: string) => void;
  /** Controlled page number (1-based) */
  page?: number;
  /** Default page for uncontrolled pagination (default: 1) */
  defaultPage?: number;
  /** Callback fired when the page changes */
  onPageChange?: (page: number) => void;
  /** Controlled column widths (columnId -> px) */
  columnWidths?: Map<string, number>;
  /** Default column widths for uncontrolled mode (override declared widths) */
  defaultColumnWidths?: Map<string, number>;
  /** Callback fired when a drag/keyboard resize settles (rounded to whole px) */
  onColumnWidthsChange?: (widths: Map<string, number>) => void;
  /** Filter debounce delay in milliseconds (default: 250) */
  filterDebounceMs?: number;
  /** Accessible `<caption>` rendered with the table. */
  caption?: ReactNode;
  /** Enable row virtualization for large datasets (50,000+ rows) */
  virtualized?: boolean;
  /**
   * Row height in pixels for virtualized mode (default: 44), or a resolver for
   * dynamic row heights (measured through the shared ResizeObserver).
   */
  virtualRowHeight?: number | ((row: TData, index: number) => number);
  /** Scroll container height for virtualized mode (default: 400) */
  virtualHeight?: number | string;
  /** Fallback message when data or search results are empty */
  emptyContent?: ReactNode;
  /** Show skeleton rows while the first page is loading. */
  loading?: boolean;
  /** Placeholder for search filter input */
  filterPlaceholder?: string;
  /** Accessible name for the search filter input (default: "Filter table") */
  filterLabel?: string;
  /** Override labels for built-in controls and announcements. */
  labels?: DataTableLabels;
  /** Controlled set of hidden column ids */
  hiddenColumns?: Set<string>;
  /** Default hidden column ids for uncontrolled mode */
  defaultHiddenColumns?: Set<string>;
  /** Callback fired when column visibility changes */
  onHiddenColumnsChange?: (hidden: Set<string>) => void;
  /** Render the built-in column visibility popover in the toolbar (default: false) */
  enableColumnVisibility?: boolean;
  /** Extra controls rendered in the toolbar (for example an export button) */
  toolbarActions?: ReactNode;
  /** Controlled set of expanded row keys */
  expandedKeys?: Set<string | number>;
  /** Default expanded row keys for uncontrolled mode */
  defaultExpandedKeys?: Set<string | number>;
  /** Callback fired when the expanded rows change */
  onExpandedChange?: (keys: Set<string | number>) => void;
  /** Predicate deciding whether a row can expand (default: all rows) */
  getRowCanExpand?: (row: TData, index: number) => boolean;
  /**
   * Renders the detail row shown beneath an expanded row. Enables the expander
   * column. Not supported together with `virtualized` (expansion is disabled).
   */
  renderExpandedRow?: (row: TData, index: number) => ReactNode;
  /**
   * Animate row reordering when the sort/filter result changes. Rows glide to
   * their new offsets via one cell-level `transform` each (transforms are not
   * rendered on the row element itself in Chromium/WebKit). Ignored when
   * `virtualized`. Default: false.
   */
  animateSort?: boolean;
  /** Additional container class */
  className?: string;
}

import type { DocItem } from "../../types";

export const doc = {
  slug: "data-table",
  title: "Data Table",
  description:
    "Data table with multi-column sorting, debounced filtering, column resizing and visibility controls, and optional row virtualization.",
  rsc: false,
  npmImport:
    'import { Table } from "@punctul/core/table";\nimport { DataTable } from "@punctul/core/table/data";',
  notes: [
    "Grouping covers all filtered rows, so it turns pagination and row expansion off (use virtualized for large sets). It is ignored in server mode. Named aggregates skip empty and non-numeric cells.",
    "Server mode (rowCount): load data from onSortChange, onFilterChange, and onPageChange. onFilterChange fires on every keystroke, so debounce the request, or use useTableQuery.",
    "URL state: parseTableQuery and serializeTableQuery from @punctul/core/table/query are server-safe; useTableQuery from @punctul/core/table/data returns the props that bind DataTable to them. See the Server grid recipe.",
    "Server mode: pass getRowId (or id on every row) when rows are selectable or expandable; position-based ids do not survive a server-side sort.",
    "Server mode with virtualized: rowCount sets the scroll length, data holds any loaded window, and select all is hidden. Very large counts can exceed the browser's maximum element height.",
  ],
  props: [
    {
      component: "DataTable",
      name: "data",
      type: "readonly TData[]",
      required: true,
      description: "Dataset array to render in table rows",
    },
    {
      component: "DataTable",
      name: "columns",
      type: "ColumnDef<TData>[]",
      required: true,
      description:
        "Column definitions with header, accessor key, cell renderer, and sorting options",
    },
    {
      component: "DataTable",
      name: "columnsKey",
      type: "string | number",
      description:
        "Change when an accessor function captures new values (e.g. the field it reads) so sorting/filtering reruns",
    },
    {
      component: "DataTable",
      name: "rowCount",
      type: "number",
      description:
        "Total rows on the server. Switches to server mode: data is the current page, already sorted and filtered; pair with pageSize or pageSizeOptions",
    },
    {
      component: "DataTable",
      name: "dataOffset",
      type: "number",
      defaultValue: "0",
      description:
        "Virtualized server mode: position of data[0] in the server result. Rows outside data show placeholders",
    },
    {
      component: "DataTable",
      name: "onVisibleRangeChange",
      type: "(range: { start: number; end: number }) => void",
      description:
        "Virtualized mode: fired when the rendered rows change (end is exclusive, overscan included); load that range",
    },
    {
      component: "DataTable",
      name: "groupBy",
      type: "readonly string[]",
      description:
        "Column ids to group rows by, outermost first. Set ColumnDef.aggregate ('sum' | 'avg' | 'min' | 'max' | 'count' | (values, rows) => ReactNode) for totals in group rows",
    },
    {
      component: "DataTable",
      name: "collapsedGroups / defaultCollapsedGroups / onCollapsedGroupsChange",
      type: "ReadonlySet<string> / ReadonlySet<string> / (collapsed) => void",
      description:
        "Controlled and uncontrolled collapsed groups; a key is the JSON array of grouped values",
    },
    {
      component: "DataTable",
      name: "error",
      type: "ReactNode",
      description: "Alert shown above the table; replaces skeletons and the empty message",
    },
    {
      component: "DataTable",
      name: "onRetry",
      type: "() => void",
      description: "Adds a retry button to the error alert",
    },
    {
      component: "DataTable",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'compact'",
      description: "Cell padding and row height density",
    },
    {
      component: "DataTable",
      name: "stickyHeader",
      type: "boolean",
      defaultValue: "false",
      description: "Locks the table header row at the top during vertical scrolling",
    },
    {
      component: "DataTable",
      name: "enableSorting",
      type: "boolean",
      defaultValue: "true",
      description: "Enables interactive multi-state column sorting (asc, desc, none)",
    },
    {
      component: "DataTable",
      name: "enableFiltering",
      type: "boolean",
      defaultValue: "false",
      description: "Enables search filter bar across rows",
    },
    {
      component: "DataTable",
      name: "enableColumnResizing",
      type: "boolean",
      defaultValue: "false",
      description:
        "Adds drag handles on column edges (pointer + keyboard resize, double-click auto-fit)",
    },
    {
      component: "DataTable",
      name: "columnWidths / defaultColumnWidths / onColumnWidthsChange",
      type: "Map<string, number> / Map<string, number> / (widths: Map<string, number>) => void",
      description: "Controlled and uncontrolled column width state (persisted in whole px)",
    },
    {
      component: "DataTable",
      name: "selectionMode",
      type: "'none' | 'single' | 'multiple'",
      defaultValue: "'none'",
      description: "Row checkbox selection capability",
    },
    {
      component: "DataTable",
      name: "selectedKeys",
      type: "Set<string | number>",
      description: "Controlled selected row keys",
    },
    {
      component: "DataTable",
      name: "defaultSelectedKeys",
      type: "Set<string | number>",
      description: "Default selected row keys for uncontrolled selection mode",
    },
    {
      component: "DataTable",
      name: "onSelectionChange",
      type: "(keys: Set<string | number>) => void",
      description: "Callback fired when row selection set changes",
    },
    {
      component: "DataTable",
      name: "getRowId",
      type: "(row: TData, index: number) => string | number",
      description:
        "Unique key extractor per row (falls back to row.id ?? row.key ?? the position in data)",
    },
    {
      component: "DataTable",
      name: "pageSize",
      type: "number",
      description: "Controlled rows per page for client-side pagination",
    },
    {
      component: "DataTable",
      name: "defaultPageSize",
      type: "number",
      defaultValue: "smallest pageSizeOptions entry, else 25",
      description:
        "Initial rows per page for uncontrolled pagination; also enables pagination on its own",
    },
    {
      component: "DataTable",
      name: "pageSizeOptions",
      type: "readonly number[]",
      description:
        "Rows-per-page choices; renders the built-in selector and enables pagination when pageSize is omitted (uncontrolled page size)",
    },
    {
      component: "DataTable",
      name: "onPageSizeChange",
      type: "(pageSize: number) => void",
      description: "Fired when the user picks a new page size (the table resets to page 1)",
    },
    {
      component: "DataTable",
      name: "virtualized",
      type: "boolean",
      defaultValue: "false",
      description: "Enables DOM virtualization for large datasets (10,000+ rows)",
    },
    {
      component: "DataTable",
      name: "virtualRowHeight",
      type: "number | ((row, index) => number)",
      defaultValue: "compact 32 / default 44 / ultra 24",
      description:
        "Minimum row height (the rendered height is measured and used), or a per-row resolver when rows differ from each other. Virtualized cells never wrap: long text is truncated, and the table scrolls sideways once columns reach their minWidth (default 120).",
    },
    {
      component: "DataTable",
      name: "virtualHeight",
      type: "number | string",
      defaultValue: "400",
      description: "Table scroll container height in pixels when virtualized is enabled",
    },
    {
      component: "DataTable",
      name: "animateSort",
      type: "boolean",
      defaultValue: "false",
      description:
        "Animates row reordering after sorting or filtering (cell-level FLIP transforms; only sort/filter changes animate, while page changes, data refreshes and row expansion re-baseline silently). Ignored when virtualized",
    },
    {
      component: "DataTable",
      name: "emptyContent",
      type: "ReactNode",
      defaultValue: "'No data available'",
      description: "Custom placeholder view rendered when table has no data",
    },
    {
      component: "DataTable",
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "Shows skeleton rows while the first page of data is loading",
    },
    {
      component: "DataTable",
      name: "filterPlaceholder",
      type: "string",
      defaultValue: "'Filter records...'",
      description: "Placeholder text for the search filter input",
    },
    {
      component: "DataTable",
      name: "filterLabel",
      type: "string",
      defaultValue: "'Filter table'",
      description: "Accessible name for the search filter input",
    },
    {
      component: "DataTable",
      name: "labels",
      type: "DataTableLabels",
      description:
        "Override built-in English labels/announcements: filter, scrollableTable, rowDetails, selectAll, selectAllOnPage, selectRow(id), sortBy(label), resizeColumn(id), expandRow, collapseRow, tablePagination, previousPage, nextPage, rowsPerPage, pageNumber(page), pageStatus(page,total,count), sortStatus(descriptors), results(count), columns, loading, group(column,value,count), retry",
    },
    {
      component: "DataTable",
      name: "hiddenColumns / defaultHiddenColumns / onHiddenColumnsChange",
      type: "Set<string> / Set<string> / (hidden: Set<string>) => void",
      description: "Controlled and uncontrolled column visibility state",
    },
    {
      component: "DataTable",
      name: "enableColumnVisibility",
      type: "boolean",
      defaultValue: "false",
      description:
        "Render the built-in Columns popover in the toolbar so users can hide and restore columns",
    },
    {
      component: "DataTable",
      name: "toolbarActions",
      type: "ReactNode",
      description:
        "Extra toolbar controls such as an export button; renders the toolbar even when filtering is disabled",
    },
    {
      component: "DataTable",
      name: "expandedKeys / defaultExpandedKeys / onExpandedChange",
      type: "Set<string | number> / Set<string | number> / (keys) => void",
      description: "Controlled and uncontrolled expandable-row state",
    },
    {
      component: "DataTable",
      name: "getRowCanExpand",
      type: "(row, index) => boolean",
      description: "Predicate deciding which rows expose the expander toggle",
    },
    {
      component: "DataTable",
      name: "renderExpandedRow",
      type: "(row, index) => ReactNode",
      description:
        "Detail row rendered beneath an expanded row; enables the expander column (not available with virtualized)",
    },
    {
      component: "DataTable",
      name: "sortDescriptors",
      type: "SortDescriptor[]",
      description: "Controlled sort descriptors (pair with `onSortChange`)",
    },
    {
      component: "DataTable",
      name: "defaultSortDescriptors",
      type: "SortDescriptor[]",
      description: "Initial sort descriptors for uncontrolled sorting",
    },
    {
      component: "DataTable",
      name: "onSortChange",
      type: "(descriptors: SortDescriptor[]) => void",
      description: "Fired when the user changes sorting",
    },
    {
      component: "DataTable",
      name: "filterText",
      type: "string",
      description: "Controlled search filter value (pair with `onFilterChange`)",
    },
    {
      component: "DataTable",
      name: "onFilterChange",
      type: "(text: string) => void",
      description: "Fired when the search filter changes",
    },
    {
      component: "DataTable",
      name: "page",
      type: "number",
      description: "Controlled page number (1-based)",
    },
    {
      component: "DataTable",
      name: "defaultPage",
      type: "number",
      defaultValue: "1",
      description: "Initial page for uncontrolled pagination",
    },
    {
      component: "DataTable",
      name: "onPageChange",
      type: "(page: number) => void",
      description: "Fired when the page changes",
    },
    {
      component: "DataTable",
      name: "filterDebounceMs",
      type: "number",
      defaultValue: "250",
      description: "Filter debounce delay in milliseconds",
    },
    {
      component: "DataTable",
      name: "caption",
      type: "ReactNode",
      description:
        "Accessible `<caption>` rendered with the table; also names the grid for assistive technology",
    },
    {
      component: "DataTableColumnToggle",
      name: "columns / hiddenColumns / onToggleColumn",
      type: "ColumnDef[] / Set<string> / (id: string) => void",
      description:
        "Popover checklist (Button trigger + Checkbox items) for hiding/showing columns — pair with the columnVisibility slice",
    },
    {
      component: "DataTableColumnToggle",
      name: "label",
      type: "string",
      defaultValue: "'Columns'",
      description: "Trigger label for the column-visibility Popover",
    },
    {
      component: "exportToCSV",
      name: "rows / columns / options.filename",
      type: "readonly TData[] / ColumnDef<TData>[] / string",
      description:
        "Client-side CSV download from the visible columns (escapes delimiters/quotes, neutralizes formula injection, and writes Date cells in local time)",
    },
    {
      component: "exportToCSV",
      name: "options.includeHeaders / options.delimiter",
      type: "boolean / string",
      defaultValue: "true / ','",
      description:
        "Header row toggle and field delimiter; writes CRLF line endings with a UTF-8 BOM",
    },
    {
      component: "toCSV",
      name: "rows / columns / options",
      type: "T[] / ColumnDef<T>[] / ExportToCSVOptions",
      description:
        "Same escaping as exportToCSV (including local-time Date cells) but returns the CSV string instead of triggering a download",
    },
    {
      component: "escapeCSVValue",
      name: "value / delimiter",
      type: "unknown / string",
      defaultValue: "delimiter = ','",
      description:
        "Quotes/escapes a single CSV field, neutralizes spreadsheet formula injection, and writes a Date in local time",
    },
    {
      component: "useDataTable",
      name: "data",
      type: "readonly TData[]",
      required: true,
      description: "Source rows, never mutated — sorting returns derived arrays",
    },
    {
      component: "useDataTable",
      name: "columns",
      type: "ColumnDef<TData>[]",
      required: true,
      description: "Column definitions shared with the DataTable rendering layer",
    },
    {
      component: "useDataTable",
      name: "columnsKey",
      type: "string | number",
      description:
        "Change when an accessor function captures new values so sorting/filtering reruns",
    },
    {
      component: "useDataTable",
      name: "enableSorting",
      type: "boolean",
      defaultValue: "true",
      description: "Enables multi-state column sorting (asc, desc, none)",
    },
    {
      component: "useDataTable",
      name: "enableFiltering",
      type: "boolean",
      defaultValue: "false",
      description:
        "Gates the global search filter pipeline (default: false — filtering only applies when enabled)",
    },
    {
      component: "useDataTable",
      name: "selectionMode",
      type: "'none' | 'single' | 'multiple'",
      defaultValue: "'none'",
      description: "Row selection behaviour",
    },
    {
      component: "useDataTable",
      name: "selectedKeys / defaultSelectedKeys / onSelectionChange",
      type: "Set<string | number> / Set<string | number> / (keys: Set<string | number>) => void",
      description: "Controlled and uncontrolled row selection state",
    },
    {
      component: "useDataTable",
      name: "getRowId",
      type: "(row: TData, index: number) => string | number",
      description:
        "Stable row identity resolver; defaults to row.id ?? row.key ?? the position in data",
    },
    {
      component: "useDataTable",
      name: "pageSize",
      type: "number",
      description: "Rows per page for client-side pagination",
    },
    {
      component: "useDataTable",
      name: "virtualized",
      type: "boolean",
      defaultValue: "false",
      description: "Signals that the consumer renders a virtualized viewport",
    },
    {
      component: "useDataTable",
      name: "filterDebounceMs",
      type: "number",
      defaultValue: "250",
      description: "Debounce applied to the search filter before it reaches the rows",
    },
    {
      component: "useDataTable",
      name: "defaultSortDescriptors",
      type: "SortDescriptor[]",
      defaultValue: "[]",
      description: "Initial sort state as { columnId, direction } descriptors",
    },
    {
      component: "useDataTable",
      name: "hiddenColumns / defaultHiddenColumns / onHiddenColumnsChange",
      type: "Set<string> / Set<string> / (hidden: Set<string>) => void",
      description: "Controlled and uncontrolled column visibility state",
    },
    {
      component: "useDataTable",
      name: "expandedKeys / defaultExpandedKeys / onExpandedChange",
      type: "Set<string | number> / Set<string | number> / (keys: Set<string | number>) => void",
      description: "Controlled and uncontrolled expandable-row state",
    },
    {
      component: "useDataTable",
      name: "getRowCanExpand",
      type: "(row: TData, index: number) => boolean",
      description: "Predicate deciding which rows expose the expander toggle",
    },
    {
      component: "useDataTable",
      name: "columnWidths / defaultColumnWidths / onColumnWidthsChange",
      type: "Map<string, number> / Map<string, number> / (widths: Map<string, number>) => void",
      description: "Controlled and uncontrolled column width state, reported in whole pixels",
    },
    {
      component: "Table",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'compact'",
      description: "Direct density prop on native <table> primitive",
    },
    {
      component: "Table",
      name: "stickyHeader",
      type: "boolean",
      defaultValue: "false",
      description: "Applies CSS position: sticky to the table header",
    },
    {
      component: "Table",
      name: "fixed",
      type: "boolean",
      defaultValue: "false",
      description: "Enforces the fixed table-layout algorithm",
    },
    {
      component: "Table",
      name: "containerClassName / containerRef / containerStyle / containerProps",
      type: "string / RefObject<HTMLDivElement | null> / CSSProperties / ComponentProps<'div'>",
      description:
        "Access the scrollable wrapper <div> that enables sticky headers (class, ref, inline style and extra div props)",
    },
    {
      component: "TableRow",
      name: "selected",
      type: "boolean",
      defaultValue: "false",
      description: "Marks a row as actively selected (data-selected styling)",
    },
    {
      component: "TableHead | TableCell",
      name: "sticky",
      type: "'start' | 'end'",
      description: "Pins the first (start) or last (end) column while scrolling horizontally",
    },
    {
      component: "TableCell",
      name: "tone",
      type: "'default' | 'muted' | 'subtle'",
      defaultValue: "'default'",
      description:
        "Text tone for cell content — use muted for secondary columns and subtle for timestamps/metadata",
    },
    {
      component: "ColumnDef<TData>",
      name: "align",
      type: "'start' | 'center' | 'end' | 'left' | 'right'",
      description:
        "Logical column alignment; left/right are legacy aliases that map to start/end and mirror in RTL",
    },
    {
      component: "ColumnDef<TData>",
      name: "numeric",
      type: "boolean",
      defaultValue: "false",
      description: "Uses tabular figures for numeric columns; pair with end alignment",
    },
    {
      component: "TableCell",
      name: "align",
      type: "'start' | 'center' | 'end' | 'left' | 'right'",
      description:
        "Logical text alignment on the static Table primitive; left and right map to start and end and mirror in RTL",
    },
    {
      component: "TableCell",
      name: "numeric",
      type: "boolean",
      defaultValue: "false",
      description: "Uses tabular figures for numeric columns; pair with end alignment",
    },
    {
      component: "TableCell",
      name: "sticky",
      type: "'start' | 'end'",
      description: "Pins the cell to the start or end edge during horizontal scrolling",
    },
    {
      component: "TableHeader | TableBody | TableFooter | TableCaption",
      name: "…native props",
      type: "ComponentProps<'thead' | 'tbody' | 'tfoot' | 'caption'>",
      description:
        "Semantic table section primitives (shin-table-header/-body/-footer/-caption) that forward every native HTML attribute",
    },
  ],
  returns: [
    {
      component: "useDataTable",
      name: "rows",
      type: "readonly TData[]",
      description: "Sorted, filtered and paginated rows ready to render",
    },
    {
      component: "useDataTable",
      name: "rawRows",
      type: "readonly TData[]",
      description: "Filtered rows before pagination and virtualization",
    },
    {
      component: "useDataTable",
      name: "totalRows",
      type: "number",
      description: "Row count after filtering, used to size the virtualized viewport",
    },
    {
      component: "useDataTable",
      name: "selection",
      type: "SelectionSlice",
      description:
        "{ selectedKeys, setSelectedKeys, handleSelectRow, handleSelectAll, isAllSelected, isSomeSelected, isSelected }",
    },
    {
      component: "useDataTable",
      name: "sorting",
      type: "SortingSlice",
      description:
        "{ sortDescriptors, setSortDescriptors, handleSortClick(columnId, isShiftPressed) }",
    },
    {
      component: "useDataTable",
      name: "filtering",
      type: "FilteringSlice",
      description: "{ filterText, setFilterText, debouncedFilter }",
    },
    {
      component: "useDataTable",
      name: "pagination",
      type: "PaginationSlice",
      description: "{ currentPage, totalPages, setCurrentPage, pageSize }",
    },
    {
      component: "useDataTable",
      name: "columnResizing",
      type: "ColumnResizingSlice",
      description:
        "{ columnWidths, setColumnWidths, resizingColumnId, handleResizePointerDown/Move/Up/Cancel, handleResizeKeyDown, handleResizeDoubleClick } — drag previews imperatively, keyboard resizes in 16px steps (64 with Shift), double-click auto-fits to content",
    },
    {
      component: "useDataTable",
      name: "columnVisibility",
      type: "ColumnVisibilitySlice",
      description:
        "{ hiddenColumns, setHiddenColumns, visibleColumns, isColumnVisible, toggleColumn }",
    },
    {
      component: "useDataTable",
      name: "rowExpansion",
      type: "RowExpansionSlice",
      description:
        "{ expandedKeys, setExpandedKeys, isExpanded, toggleRowExpanded, getRowCanExpand }",
    },
    {
      component: "useDataTable",
      name: "extractRowId",
      type: "(row: TData, index: number) => string | number",
      description: "Resolves the stable key of a row",
    },
    {
      component: "useDataTable",
      name: "getCellValue",
      type: "(row: TData, column: ColumnDef<TData>) => unknown",
      description: "Reads a single cell value for custom renderers",
    },
  ],
} satisfies DocItem;

<!-- AUTO-GENERATED from apps/docs/content/components/data-table/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Data Table

> Client component · [Live documentation](/docs/components/data-table)

Data table with multi-column sorting, debounced filtering, column resizing and visibility controls, and optional row virtualization.

## Installation

Eject the source into your project:

```bash
npx shinui add table
```

Or import the published package:

```tsx
import { Table } from "@punctul/core/table";
import { DataTable } from "@punctul/core/table/data";
```

## Props

### DataTable

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly TData[] | — | Dataset array to render in table rows |
| columns * | ColumnDef<TData>[] | — | Column definitions with header, accessor key, cell renderer, and sorting options |
| columnsKey | string \| number | — | Change when an accessor function captures new values (e.g. the field it reads) so sorting/filtering reruns |
| rowCount | number | — | Total rows on the server. Switches to server mode: data is the current page, already sorted and filtered; pair with pageSize or pageSizeOptions |
| dataOffset | number | 0 | Virtualized server mode: position of data[0] in the server result. Rows outside data show placeholders |
| onVisibleRangeChange | (range: { start: number; end: number }) => void | — | Virtualized mode: fired when the rendered rows change (end is exclusive, overscan included); load that range |
| groupBy | readonly string[] | — | Column ids to group rows by, outermost first. Set ColumnDef.aggregate ('sum' \| 'avg' \| 'min' \| 'max' \| 'count' \| (values, rows) => ReactNode) for totals in group rows |
| collapsedGroups / defaultCollapsedGroups / onCollapsedGroupsChange | ReadonlySet<string> / ReadonlySet<string> / (collapsed) => void | — | Controlled and uncontrolled collapsed groups; a key is the JSON array of grouped values |
| error | ReactNode | — | Alert shown above the table; replaces skeletons and the empty message |
| onRetry | () => void | — | Adds a retry button to the error alert |
| density | 'compact' \| 'default' \| 'ultra' | 'compact' | Cell padding and row height density |
| stickyHeader | boolean | false | Locks the table header row at the top during vertical scrolling |
| enableSorting | boolean | true | Enables interactive multi-state column sorting (asc, desc, none) |
| enableFiltering | boolean | false | Enables search filter bar across rows |
| enableColumnResizing | boolean | false | Adds drag handles on column edges (pointer + keyboard resize, double-click auto-fit) |
| columnWidths / defaultColumnWidths / onColumnWidthsChange | Map<string, number> / Map<string, number> / (widths: Map<string, number>) => void | — | Controlled and uncontrolled column width state (persisted in whole px) |
| selectionMode | 'none' \| 'single' \| 'multiple' | 'none' | Row checkbox selection capability |
| selectedKeys | Set<string \| number> | — | Controlled selected row keys |
| defaultSelectedKeys | Set<string \| number> | — | Default selected row keys for uncontrolled selection mode |
| onSelectionChange | (keys: Set<string \| number>) => void | — | Callback fired when row selection set changes |
| getRowId | (row: TData, index: number) => string \| number | — | Unique key extractor per row (falls back to row.id ?? row.key ?? the position in data) |
| pageSize | number | — | Controlled rows per page for client-side pagination |
| defaultPageSize | number | smallest pageSizeOptions entry, else 25 | Initial rows per page for uncontrolled pagination; also enables pagination on its own |
| pageSizeOptions | readonly number[] | — | Rows-per-page choices; renders the built-in selector and enables pagination when pageSize is omitted (uncontrolled page size) |
| onPageSizeChange | (pageSize: number) => void | — | Fired when the user picks a new page size (the table resets to page 1) |
| virtualized | boolean | false | Enables DOM virtualization for large datasets (10,000+ rows) |
| virtualRowHeight | number \| ((row, index) => number) | compact 32 / default 44 / ultra 24 | Minimum row height (the rendered height is measured and used), or a per-row resolver when rows differ from each other. Virtualized cells never wrap: long text is truncated, and the table scrolls sideways once columns reach their minWidth (default 120). |
| virtualHeight | number \| string | 400 | Table scroll container height in pixels when virtualized is enabled |
| animateSort | boolean | false | Animates row reordering after sorting or filtering (cell-level FLIP transforms; only sort/filter changes animate, while page changes, data refreshes and row expansion re-baseline silently). Ignored when virtualized |
| emptyContent | ReactNode | 'No data available' | Custom placeholder view rendered when table has no data |
| loading | boolean | false | Shows skeleton rows while the first page of data is loading |
| filterPlaceholder | string | 'Filter records...' | Placeholder text for the search filter input |
| filterLabel | string | 'Filter table' | Accessible name for the search filter input |
| labels | DataTableLabels | — | Override built-in English labels/announcements: filter, scrollableTable, rowDetails, selectAll, selectAllOnPage, selectRow(id), sortBy(label), resizeColumn(id), expandRow, collapseRow, tablePagination, previousPage, nextPage, rowsPerPage, pageNumber(page), pageStatus(page,total,count), sortStatus(descriptors), results(count), columns, loading, group(column,value,count), retry |
| hiddenColumns / defaultHiddenColumns / onHiddenColumnsChange | Set<string> / Set<string> / (hidden: Set<string>) => void | — | Controlled and uncontrolled column visibility state |
| enableColumnVisibility | boolean | false | Render the built-in Columns popover in the toolbar so users can hide and restore columns |
| toolbarActions | ReactNode | — | Extra toolbar controls such as an export button; renders the toolbar even when filtering is disabled |
| expandedKeys / defaultExpandedKeys / onExpandedChange | Set<string \| number> / Set<string \| number> / (keys) => void | — | Controlled and uncontrolled expandable-row state |
| getRowCanExpand | (row, index) => boolean | — | Predicate deciding which rows expose the expander toggle |
| renderExpandedRow | (row, index) => ReactNode | — | Detail row rendered beneath an expanded row; enables the expander column (not available with virtualized) |
| sortDescriptors | SortDescriptor[] | — | Controlled sort descriptors (pair with `onSortChange`) |
| defaultSortDescriptors | SortDescriptor[] | — | Initial sort descriptors for uncontrolled sorting |
| onSortChange | (descriptors: SortDescriptor[]) => void | — | Fired when the user changes sorting |
| filterText | string | — | Controlled search filter value (pair with `onFilterChange`) |
| onFilterChange | (text: string) => void | — | Fired when the search filter changes |
| page | number | — | Controlled page number (1-based) |
| defaultPage | number | 1 | Initial page for uncontrolled pagination |
| onPageChange | (page: number) => void | — | Fired when the page changes |
| filterDebounceMs | number | 250 | Filter debounce delay in milliseconds |
| caption | ReactNode | — | Accessible `<caption>` rendered with the table; also names the grid for assistive technology |

### DataTableColumnToggle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| columns / hiddenColumns / onToggleColumn | ColumnDef[] / Set<string> / (id: string) => void | — | Popover checklist (Button trigger + Checkbox items) for hiding/showing columns — pair with the columnVisibility slice |
| label | string | 'Columns' | Trigger label for the column-visibility Popover |

### exportToCSV

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| rows / columns / options.filename | readonly TData[] / ColumnDef<TData>[] / string | — | Client-side CSV download from the visible columns (escapes delimiters/quotes, neutralizes formula injection, and writes Date cells in local time) |
| options.includeHeaders / options.delimiter | boolean / string | true / ',' | Header row toggle and field delimiter; writes CRLF line endings with a UTF-8 BOM |

### toCSV

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| rows / columns / options | T[] / ColumnDef<T>[] / ExportToCSVOptions | — | Same escaping as exportToCSV (including local-time Date cells) but returns the CSV string instead of triggering a download |

### escapeCSVValue

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value / delimiter | unknown / string | delimiter = ',' | Quotes/escapes a single CSV field, neutralizes spreadsheet formula injection, and writes a Date in local time |

### useDataTable

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| data * | readonly TData[] | — | Source rows, never mutated — sorting returns derived arrays |
| columns * | ColumnDef<TData>[] | — | Column definitions shared with the DataTable rendering layer |
| columnsKey | string \| number | — | Change when an accessor function captures new values so sorting/filtering reruns |
| enableSorting | boolean | true | Enables multi-state column sorting (asc, desc, none) |
| enableFiltering | boolean | false | Gates the global search filter pipeline (default: false — filtering only applies when enabled) |
| selectionMode | 'none' \| 'single' \| 'multiple' | 'none' | Row selection behaviour |
| selectedKeys / defaultSelectedKeys / onSelectionChange | Set<string \| number> / Set<string \| number> / (keys: Set<string \| number>) => void | — | Controlled and uncontrolled row selection state |
| getRowId | (row: TData, index: number) => string \| number | — | Stable row identity resolver; defaults to row.id ?? row.key ?? the position in data |
| pageSize | number | — | Rows per page for client-side pagination |
| virtualized | boolean | false | Signals that the consumer renders a virtualized viewport |
| filterDebounceMs | number | 250 | Debounce applied to the search filter before it reaches the rows |
| defaultSortDescriptors | SortDescriptor[] | [] | Initial sort state as { columnId, direction } descriptors |
| hiddenColumns / defaultHiddenColumns / onHiddenColumnsChange | Set<string> / Set<string> / (hidden: Set<string>) => void | — | Controlled and uncontrolled column visibility state |
| expandedKeys / defaultExpandedKeys / onExpandedChange | Set<string \| number> / Set<string \| number> / (keys: Set<string \| number>) => void | — | Controlled and uncontrolled expandable-row state |
| getRowCanExpand | (row: TData, index: number) => boolean | — | Predicate deciding which rows expose the expander toggle |
| columnWidths / defaultColumnWidths / onColumnWidthsChange | Map<string, number> / Map<string, number> / (widths: Map<string, number>) => void | — | Controlled and uncontrolled column width state, reported in whole pixels |

### Table

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| density | 'compact' \| 'default' \| 'ultra' | 'compact' | Direct density prop on native <table> primitive |
| stickyHeader | boolean | false | Applies CSS position: sticky to the table header |
| fixed | boolean | false | Enforces the fixed table-layout algorithm |
| containerClassName / containerRef / containerStyle / containerProps | string / RefObject<HTMLDivElement \| null> / CSSProperties / ComponentProps<'div'> | — | Access the scrollable wrapper <div> that enables sticky headers (class, ref, inline style and extra div props) |

### TableRow

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| selected | boolean | false | Marks a row as actively selected (data-selected styling) |

### TableHead | TableCell

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| sticky | 'start' \| 'end' | — | Pins the first (start) or last (end) column while scrolling horizontally |

### TableCell

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| tone | 'default' \| 'muted' \| 'subtle' | 'default' | Text tone for cell content — use muted for secondary columns and subtle for timestamps/metadata |
| align | 'start' \| 'center' \| 'end' \| 'left' \| 'right' | — | Logical text alignment on the static Table primitive; left and right map to start and end and mirror in RTL |
| numeric | boolean | false | Uses tabular figures for numeric columns; pair with end alignment |
| sticky | 'start' \| 'end' | — | Pins the cell to the start or end edge during horizontal scrolling |

### ColumnDef<TData>

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| align | 'start' \| 'center' \| 'end' \| 'left' \| 'right' | — | Logical column alignment; left/right are legacy aliases that map to start/end and mirror in RTL |
| numeric | boolean | false | Uses tabular figures for numeric columns; pair with end alignment |

### TableHeader | TableBody | TableFooter | TableCaption

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'thead' \| 'tbody' \| 'tfoot' \| 'caption'> | — | Semantic table section primitives (shin-table-header/-body/-footer/-caption) that forward every native HTML attribute |

## Return value

### useDataTable

| Return key | Type | Description |
| :--- | :--- | :--- |
| rows | readonly TData[] | Sorted, filtered and paginated rows ready to render |
| rawRows | readonly TData[] | Filtered rows before pagination and virtualization |
| totalRows | number | Row count after filtering, used to size the virtualized viewport |
| selection | SelectionSlice | { selectedKeys, setSelectedKeys, handleSelectRow, handleSelectAll, isAllSelected, isSomeSelected, isSelected } |
| sorting | SortingSlice | { sortDescriptors, setSortDescriptors, handleSortClick(columnId, isShiftPressed) } |
| filtering | FilteringSlice | { filterText, setFilterText, debouncedFilter } |
| pagination | PaginationSlice | { currentPage, totalPages, setCurrentPage, pageSize } |
| columnResizing | ColumnResizingSlice | { columnWidths, setColumnWidths, resizingColumnId, handleResizePointerDown/Move/Up/Cancel, handleResizeKeyDown, handleResizeDoubleClick } — drag previews imperatively, keyboard resizes in 16px steps (64 with Shift), double-click auto-fits to content |
| columnVisibility | ColumnVisibilitySlice | { hiddenColumns, setHiddenColumns, visibleColumns, isColumnVisible, toggleColumn } |
| rowExpansion | RowExpansionSlice | { expandedKeys, setExpandedKeys, isExpanded, toggleRowExpanded, getRowCanExpand } |
| extractRowId | (row: TData, index: number) => string \| number | Resolves the stable key of a row |
| getCellValue | (row: TData, column: ColumnDef<TData>) => unknown | Reads a single cell value for custom renderers |

## Usage notes

- Grouping covers all filtered rows, so it turns pagination and row expansion off (use virtualized for large sets). It is ignored in server mode. Named aggregates skip empty and non-numeric cells.
- Server mode (rowCount): load data from onSortChange, onFilterChange, and onPageChange. onFilterChange fires on every keystroke, so debounce the request, or use useTableQuery.
- URL state: parseTableQuery and serializeTableQuery from @punctul/core/table/query are server-safe; useTableQuery from @punctul/core/table/data returns the props that bind DataTable to them. See the Server grid recipe.
- Server mode: pass getRowId (or id on every row) when rows are selectable or expandable; position-based ids do not survive a server-side sort.
- Server mode with virtualized: rowCount sets the scroll length, data holds any loaded window, and select all is hidden. Very large counts can exceed the browser's maximum element height.

## Source

/docs/components/data-table

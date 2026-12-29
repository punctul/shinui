---
"@punctul/core": minor
"shinui": minor
---

`DataTable` and `useDataTable` accept `rowCount` for server-paginated data. When it is set, `data` is
the current page: the table counts pages from `rowCount` and leaves sorting and filtering to the
server, while still reporting `onSortChange`, `onFilterChange`, and `onPageChange`.

Also new: `useTableQuery` and the server-safe `@punctul/core/table/query` entry (`parseTableQuery`,
`serializeTableQuery`) for URL-held table state, and `dataOffset` / `onVisibleRangeChange` for loading
rows while a virtualized table scrolls.

`DataTable` can group rows with `groupBy`, with per-group totals from `ColumnDef.aggregate`.

New components: `LogViewer` (`@punctul/core/log-viewer`) and the server-rendered `DiffViewer`
(`@punctul/core/diff-viewer`). `DataTable` also gains `error` / `onRetry` and controllable
`collapsedGroups`, and a virtualized server-mode table scrolls to the top when sort or search changes.

Fixes: a rejected `Dropzone` drop keeps the attached files; percent `NumberField` steps by one
point; loading toasts are trimmed last; `useLocalStorage` keeps value identity with inline
(de)serializers. `VirtualList` accepts `getKey` (`useVirtualList`: `getItemKey`).

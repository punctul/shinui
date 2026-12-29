import type { SortDescriptor } from "../table-types";

export interface TableQuery {
  /** 1-based page number. */
  page: number;
  pageSize: number;
  sort: SortDescriptor[];
  /** Raw search text. Untrusted: bind it as a query parameter. */
  filter: string;
}

export interface TableQueryOptions {
  /** Column ids the server can sort by. Anything else in the URL is dropped. */
  sortableColumns: readonly string[];
  /** Allowed page sizes; the first is the default (default: `[25]`). */
  pageSizeOptions?: readonly number[];
  /** Sort used when the URL has no `sort` parameter. */
  defaultSort?: readonly SortDescriptor[];
}

/** `URLSearchParams`, or the `searchParams` object a framework hands a page. */
export type TableSearchParams = URLSearchParams | Record<string, string | string[] | undefined>;

// Both bound what an edited URL can ask of a database (OFFSET and LIKE).
const MAX_PAGE = 100_000;
const MAX_FILTER_LENGTH = 200;

const encodeSort = (sort: readonly SortDescriptor[]): string =>
  sort.map((s) => (s.direction === "desc" ? `-${s.columnId}` : s.columnId)).join(",");

/**
 * Reads `?page=2&size=50&sort=name,-cpu&q=api` into a validated query.
 * Column ids therefore cannot contain a comma or start with `-`.
 */
export function parseTableQuery(
  params: TableSearchParams,
  { sortableColumns, pageSizeOptions = [25], defaultSort = [] }: TableQueryOptions,
): TableQuery {
  const read = (key: string): string | null => {
    if (params instanceof URLSearchParams) return params.get(key);
    const value = Object.hasOwn(params, key) ? params[key] : undefined;
    return (Array.isArray(value) ? value[0] : value) ?? null;
  };

  const page = Number(read("page"));
  const size = Number(read("size"));
  const rawSort = read("sort");

  const sort: SortDescriptor[] = [];
  if (rawSort === null) {
    sort.push(...defaultSort);
  } else {
    for (const token of rawSort.split(",")) {
      const descending = token.startsWith("-");
      const columnId = descending ? token.slice(1) : token;
      if (!sortableColumns.includes(columnId) || sort.some((s) => s.columnId === columnId)) {
        continue;
      }
      sort.push({ columnId, direction: descending ? "desc" : "asc" });
    }
  }

  return {
    page: Number.isInteger(page) && page > 0 ? Math.min(page, MAX_PAGE) : 1,
    pageSize: pageSizeOptions.includes(size) ? size : (pageSizeOptions[0] ?? 25),
    sort,
    filter: (read("q") ?? "").slice(0, MAX_FILTER_LENGTH),
  };
}

/** Inverse of `parseTableQuery`, without the leading `?`. Defaults are omitted. */
export function serializeTableQuery(
  query: TableQuery,
  { pageSizeOptions = [25], defaultSort = [] }: TableQueryOptions,
): string {
  const params = new URLSearchParams();
  if (query.page > 1) params.set("page", String(query.page));
  if (query.pageSize !== (pageSizeOptions[0] ?? 25)) params.set("size", String(query.pageSize));
  // An empty `sort=` records that the user cleared a default sort.
  const sort = encodeSort(query.sort);
  if (sort !== encodeSort(defaultSort)) params.set("sort", sort);
  if (query.filter) params.set("q", query.filter);
  return params.toString();
}

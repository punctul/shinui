"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { serializeTableQuery, type TableQuery, type TableQueryOptions } from "../query/table-query";
import type { SortDescriptor } from "../table-types";

export interface UseTableQueryOptions {
  /** Current query, parsed from the URL (or whatever `onNavigate` updates). */
  query: TableQuery;
  options: TableQueryOptions;
  /**
   * Apply the new search string (no leading `?`). It holds only the table keys, so merge it
   * into any other URL parameters you keep. `replace` is true for search
   * text edits, which should not each add a history entry.
   */
  onNavigate: (search: string, navigation: { replace: boolean }) => void;
  /** Delay before search text is applied (default: 300). */
  debounceMs?: number;
}

/** Binds a server-mode `DataTable` to URL state. */
export function useTableQuery({
  query,
  options,
  onNavigate,
  debounceMs = 300,
}: UseTableQueryOptions) {
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(query);
  // Search text typed but not yet applied.
  const [draft, setDraft] = useState<string | null>(null);
  const draftRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Lets two changes in one event (sort, then back to page 1) build on each other.
  const latestRef = useRef(optimistic);
  latestRef.current = optimistic;

  const navigate = (patch: Partial<TableQuery>) => {
    clearTimeout(timerRef.current);
    const text = draftRef.current;
    draftRef.current = null;
    setDraft(null);

    const previous = latestRef.current;
    const next = { ...previous, ...patch };
    if (text !== null && text !== previous.filter) {
      next.filter = text;
      next.page = 1;
    }
    const search = serializeTableQuery(next, options);
    if (search === serializeTableQuery(previous, options)) return;
    latestRef.current = next;
    startTransition(() => {
      setOptimistic(next);
      onNavigate(search, { replace: next.filter !== previous.filter });
    });
  };
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return {
    isPending,
    /** Spread onto `DataTable`, next to `data`, `rowCount`, and `columns`. */
    tableProps: {
      page: optimistic.page,
      pageSize: optimistic.pageSize,
      sortDescriptors: optimistic.sort,
      filterText: draft ?? optimistic.filter,
      loading: isPending,
      ...(options.pageSizeOptions ? { pageSizeOptions: options.pageSizeOptions } : {}),
      onPageChange: (page: number) => {
        // DataTable resets to page 1 on every keystroke; the debounced edit does that.
        if (page === 1 && draftRef.current !== null) return;
        navigate({ page });
      },
      onPageSizeChange: (pageSize: number) => navigate({ pageSize, page: 1 }),
      onSortChange: (sort: SortDescriptor[]) => navigate({ sort, page: 1 }),
      onFilterChange: (text: string) => {
        draftRef.current = text;
        setDraft(text);
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => navigateRef.current({}), debounceMs);
      },
    },
  };
}

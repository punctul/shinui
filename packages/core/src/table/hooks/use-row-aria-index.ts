"use client";

import { useMemo } from "react";

interface UseRowAriaIndexOptions<TData> {
  hasExpander: boolean;
  virtualized: boolean;
  /** Server mode: `sortedData` is one page of this many rows. */
  rowCount: number | undefined;
  rowIndexBase: number;
  pageLength: number;
  sortedData: readonly TData[];
  expandedKeys: ReadonlySet<string | number>;
  closingRowIds: ReadonlySet<string | number>;
  extractRowId: (row: TData, index: number) => string | number;
  isExpanded: (id: string | number) => boolean;
}

export function useRowAriaIndex<TData>({
  hasExpander,
  virtualized,
  rowCount,
  rowIndexBase,
  pageLength,
  sortedData,
  expandedKeys,
  closingRowIds,
  extractRowId,
  isExpanded,
}: UseRowAriaIndexOptions<TData>) {
  // Detail rows are real <tr> elements; include them in the table's row count
  // and in each row's `aria-rowindex` so expanding a row does not shift the
  // announced position of every row below it.
  return useMemo(() => {
    const byId = new Map<string | number, { row: number; detail?: number }>();
    if (!hasExpander || (expandedKeys.size === 0 && closingRowIds.size === 0)) {
      return { rowAriaIndex: byId, detailRowCount: 0 };
    }

    const pageStart = rowIndexBase;
    const pageEnd = virtualized ? 0 : rowIndexBase + pageLength;
    // In server mode `sortedData` is only the current page.
    const firstIndex = rowCount === undefined ? 0 : rowIndexBase;
    let cursor = 2 + firstIndex; // Row 1 is the header row.
    let details = 0;
    for (const [index, row] of sortedData.entries()) {
      const absoluteIndex = firstIndex + index;
      const id = extractRowId(row, absoluteIndex);
      const isRowExpanded = isExpanded(id) || closingRowIds.has(id);
      const shouldRecord = !virtualized && absoluteIndex >= pageStart && absoluteIndex < pageEnd;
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
    pageLength,
    rowCount,
    rowIndexBase,
    sortedData,
    virtualized,
  ]);
}

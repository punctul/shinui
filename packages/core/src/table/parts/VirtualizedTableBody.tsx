"use client";

import { useVirtualList } from "@punctul/primitives/performance";
import { memo, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Skeleton } from "../../skeleton";
import type { DataTableLabels } from "../data-table-types";
import { TableCell, TableRow } from "../Table";
import type { ColumnDef, SelectionMode, TableRange } from "../table-types";
import { getColumnLabel, type TableEntry } from "../utils/group-rows";
import type { StickyColumnOffset } from "../utils/sticky-offsets";
import { DataTableGroupRow } from "./DataTableGroupRow";
import { DataTableRow } from "./DataTableRow";

interface VirtualizedTableBodyProps<TData extends Record<string, unknown>> {
  sortedData: readonly TData[];
  /** Rows to virtualize; larger than `sortedData` when it is a server window. */
  rowCount: number;
  dataOffset: number;
  onVisibleRangeChange?: ((range: TableRange) => void) | undefined;
  /** Height for rows that are not loaded yet. */
  placeholderHeight: number;
  /** Grouped tables: virtualize these instead of `sortedData`. */
  entries?: readonly TableEntry<TData>[] | undefined;
  onToggleGroup: (key: string) => void;
  allColumns: ColumnDef<TData>[];
  columns: ColumnDef<TData>[];
  selectionMode: SelectionMode;
  selectionGroupName: string;
  selectedKeys: Set<string | number>;
  extractRowId: (row: TData, index: number) => string | number;
  handleSelectRow: (id: string | number) => void;
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown;
  virtualRowHeight: number | ((row: TData, index: number) => number);
  virtualContainerRef: RefObject<HTMLDivElement | null>;
  labels?: DataTableLabels | undefined;
  stickyOffsets?: ReadonlyMap<string, StickyColumnOffset> | undefined;
  selectionStickyOffset?: number | undefined;
}

function VirtualizedTableBodyInner<TData extends Record<string, unknown>>({
  sortedData,
  rowCount,
  dataOffset,
  onVisibleRangeChange,
  placeholderHeight,
  entries,
  onToggleGroup,
  allColumns,
  columns,
  selectionMode,
  selectionGroupName,
  selectedKeys,
  extractRowId,
  handleSelectRow,
  getCellValue,
  virtualRowHeight,
  virtualContainerRef,
  labels,
  stickyOffsets,
  selectionStickyOffset,
}: VirtualizedTableBodyProps<TData>) {
  // A numeric height is only the minimum: themes, fonts and custom cells can make rows taller,
  // and the spacers must use what is really on screen. Keeps the tallest seen, so it never
  // oscillates; rows of different heights need the function form.
  const baseHeight = typeof virtualRowHeight === "number" ? virtualRowHeight : 0;
  const [rendered, setRendered] = useState({ base: baseHeight, height: baseHeight });
  const calibrateRow = useCallback(
    (node: HTMLElement | null) => {
      const height = node?.getBoundingClientRect().height ?? 0;
      if (height <= 0) return undefined;
      setRendered((previous) => {
        const current = previous.base === baseHeight ? previous.height : baseHeight;
        if (height <= current && previous.base === baseHeight) return previous;
        return { base: baseHeight, height: Math.max(current, height) };
      });
      return undefined;
    },
    [baseHeight],
  );
  const rowHeight = rendered.base === baseHeight ? rendered.height : baseHeight;

  const resolvedItemHeight = useMemo(
    () =>
      typeof virtualRowHeight === "function"
        ? (index: number) => {
            const entry = entries?.[index];
            const row = entry
              ? entry.type === "row"
                ? entry.row
                : undefined
              : sortedData[index - dataOffset];
            return row ? virtualRowHeight(row, index) : placeholderHeight;
          }
        : rowHeight,
    [sortedData, entries, dataOffset, placeholderHeight, virtualRowHeight, rowHeight],
  );

  const { virtualItems, totalSize, measureElement } = useVirtualList({
    itemCount: entries?.length ?? rowCount,
    itemHeight: resolvedItemHeight,
    containerRef: virtualContainerRef,
    overscan: 4,
    resetKey: typeof virtualRowHeight === "function" ? (entries ?? sortedData) : undefined,
  });

  const start = virtualItems[0]?.index ?? 0;
  const end = (virtualItems[virtualItems.length - 1]?.index ?? -1) + 1;
  const onRangeRef = useRef(onVisibleRangeChange);
  onRangeRef.current = onVisibleRangeChange;
  useEffect(() => {
    if (end > start) onRangeRef.current?.({ start, end });
  }, [start, end]);

  return (
    <>
      {virtualItems.length > 0 && virtualItems[0]!.start > 0 && (
        /* biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: spacer row is layout-only */
        <tr role="presentation" style={{ height: `${virtualItems[0]!.start}px` }}>
          <td role="presentation" colSpan={columns.length + (selectionMode !== "none" ? 1 : 0)} />
        </tr>
      )}

      {virtualItems.map((virtualRow) => {
        const entry = entries?.[virtualRow.index];
        if (entry?.type === "group") {
          return (
            <DataTableGroupRow
              key={entry.key}
              group={entry}
              columns={columns}
              columnLabel={getColumnLabel(allColumns, entry.columnId)}
              selectionMode={selectionMode}
              onToggle={onToggleGroup}
              rowIndex={virtualRow.index + 2}
              height={typeof virtualRowHeight === "number" ? virtualRowHeight : undefined}
              measureRef={typeof virtualRowHeight === "function" ? measureElement : calibrateRow}
              dataIndex={virtualRow.index}
              labels={labels}
              stickyOffsets={stickyOffsets}
            />
          );
        }
        // `index` drives cell renderers and fallback ids: the row's place in the data.
        const index = entry ? entry.index : virtualRow.index;
        const row = entry ? entry.row : sortedData[virtualRow.index - dataOffset];
        if (!row) {
          return (
            <TableRow
              key={`pending-${virtualRow.index}`}
              aria-rowindex={virtualRow.index + 2}
              data-index={virtualRow.index}
              data-pending="true"
              style={{ height: `${virtualRow.size}px` }}
            >
              {selectionMode !== "none" && <TableCell className="shin-table-selection-cell" />}
              {columns.map((column) => (
                <TableCell key={column.id} className="shin-table-skeleton-cell">
                  <Skeleton animation="pulse" height="0.875rem" width="70%" />
                </TableCell>
              ))}
            </TableRow>
          );
        }
        const rowId = extractRowId(row, index);

        return (
          <DataTableRow
            key={rowId}
            row={row}
            index={index}
            rowIndex={virtualRow.index + 2}
            columns={columns}
            selectionMode={selectionMode}
            selectionGroupName={selectionGroupName}
            selected={selectedKeys.has(rowId)}
            rowId={rowId}
            extractRowId={extractRowId}
            handleSelectRow={handleSelectRow}
            getCellValue={getCellValue}
            height={typeof virtualRowHeight === "number" ? virtualRowHeight : undefined}
            labels={labels}
            measureRef={typeof virtualRowHeight === "function" ? measureElement : calibrateRow}
            dataIndex={virtualRow.index}
            stickyOffsets={stickyOffsets}
            selectionStickyOffset={selectionStickyOffset}
          />
        );
      })}

      {virtualItems.length > 0 && totalSize - virtualItems[virtualItems.length - 1]!.end > 0 && (
        /* biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: spacer row is layout-only */
        <tr
          role="presentation"
          style={{
            height: `${totalSize - virtualItems[virtualItems.length - 1]!.end}px`,
          }}
        >
          <td role="presentation" colSpan={columns.length + (selectionMode !== "none" ? 1 : 0)} />
        </tr>
      )}
    </>
  );
}

export const VirtualizedTableBody = memo(
  VirtualizedTableBodyInner,
) as typeof VirtualizedTableBodyInner;

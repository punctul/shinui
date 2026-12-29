"use client";

import { useVirtualList } from "@punctul/primitives/performance";
import { memo, type RefObject, useMemo } from "react";
import type { DataTableLabels } from "../data-table-types";
import type { ColumnDef, SelectionMode } from "../table-types";
import type { StickyColumnOffset } from "../utils/sticky-offsets";
import { DataTableRow } from "./DataTableRow";

interface VirtualizedTableBodyProps<TData extends Record<string, unknown>> {
  sortedData: readonly TData[];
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
  const resolvedItemHeight = useMemo(
    () =>
      typeof virtualRowHeight === "function"
        ? (index: number) => virtualRowHeight(sortedData[index]!, index)
        : virtualRowHeight,
    [sortedData, virtualRowHeight],
  );

  const { virtualItems, totalSize, measureElement } = useVirtualList({
    itemCount: sortedData.length,
    itemHeight: resolvedItemHeight,
    containerRef: virtualContainerRef,
    overscan: 4,
    resetKey: typeof virtualRowHeight === "function" ? sortedData : undefined,
  });

  return (
    <>
      {virtualItems.length > 0 && virtualItems[0]!.start > 0 && (
        /* biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: spacer row is layout-only */
        <tr role="presentation" style={{ height: `${virtualItems[0]!.start}px` }}>
          <td role="presentation" colSpan={columns.length + (selectionMode !== "none" ? 1 : 0)} />
        </tr>
      )}

      {virtualItems.map((virtualRow) => {
        const row = sortedData[virtualRow.index];
        if (!row) return null;
        const rowId = extractRowId(row, virtualRow.index);

        return (
          <DataTableRow
            key={rowId}
            row={row}
            index={virtualRow.index}
            rowIndex={virtualRow.index + 2}
            columns={columns}
            selectionMode={selectionMode}
            selectionGroupName={selectionGroupName}
            selected={selectedKeys.has(rowId)}
            rowId={rowId}
            extractRowId={extractRowId}
            handleSelectRow={handleSelectRow}
            getCellValue={getCellValue}
            height={typeof virtualRowHeight === "number" ? virtualRow.size : undefined}
            labels={labels}
            measureRef={typeof virtualRowHeight === "function" ? measureElement : undefined}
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

import type { CSSProperties } from "react";
import type { DataTableLabels } from "../data-table-types";
import { TableCell, TableRow } from "../Table";
import type { ColumnDef, SelectionMode } from "../table-types";
import type { GroupEntry } from "../utils/group-rows";
import type { StickyColumnOffset } from "../utils/sticky-offsets";
import { resolveTableAlign } from "../utils/table-constants";

interface DataTableGroupRowProps<TData> {
  group: GroupEntry;
  columns: ColumnDef<TData>[];
  /** Label of the column this group is made from. */
  columnLabel: string;
  selectionMode: SelectionMode;
  onToggle: (key: string) => void;
  rowIndex: number;
  height?: number | undefined;
  measureRef?: ((node: HTMLElement | null) => (() => void) | undefined) | undefined;
  dataIndex?: number | undefined;
  labels?: DataTableLabels | undefined;
  stickyOffsets?: ReadonlyMap<string, StickyColumnOffset> | undefined;
}

/** Header row of a group: a toggle in the first column, aggregates under theirs. */
export function DataTableGroupRow<TData>({
  group,
  columns,
  columnLabel,
  selectionMode,
  onToggle,
  rowIndex,
  height,
  measureRef,
  dataIndex,
  labels,
  stickyOffsets,
}: DataTableGroupRowProps<TData>) {
  return (
    <TableRow
      ref={measureRef}
      className="shin-table-group-row"
      aria-rowindex={rowIndex}
      data-index={dataIndex}
      style={height !== undefined ? { height: `${height}px` } : undefined}
    >
      {selectionMode !== "none" && <TableCell className="shin-table-selection-cell" />}
      {columns.map((column, columnIndex) => {
        const offset = stickyOffsets?.get(column.id);
        const style: CSSProperties = {};
        if (offset?.start !== undefined) style.insetInlineStart = `${offset.start}px`;
        if (offset?.end !== undefined) style.insetInlineEnd = `${offset.end}px`;

        return (
          <TableCell
            key={column.id}
            sticky={column.sticky}
            align={columnIndex === 0 ? undefined : resolveTableAlign(column.align)}
            numeric={columnIndex === 0 ? false : column.numeric}
            style={style}
          >
            {columnIndex === 0 && (
              <button
                type="button"
                className="shin-table-group-toggle shin-touch-target"
                data-depth={group.depth}
                aria-expanded={group.expanded}
                onClick={() => onToggle(group.key)}
              >
                <span className="shin-table-expand-icon" data-expanded={group.expanded}>
                  ▸
                </span>
                {labels?.group?.(columnLabel, group.value, group.count) ??
                  `${columnLabel}: ${group.value || "(empty)"} (${group.count})`}
              </button>
            )}
            {group.aggregates.get(column.id)}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

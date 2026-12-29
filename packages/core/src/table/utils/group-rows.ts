import type { ReactNode } from "react";
import type { ColumnDef } from "../table-types";

export interface GroupEntry {
  type: "group";
  /** Stable across sorting: the grouped values from the root down. */
  key: string;
  columnId: string;
  value: string;
  depth: number;
  count: number;
  expanded: boolean;
  /** columnId -> aggregated value, for columns that declare `aggregate`. */
  aggregates: ReadonlyMap<string, ReactNode>;
}

export interface RowEntry<TData> {
  type: "row";
  row: TData;
  /** Position in the sorted rows. */
  index: number;
}

export type TableEntry<TData> = GroupEntry | RowEntry<TData>;

const FORMAT = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

function aggregate<TData>(
  column: ColumnDef<TData>,
  rows: readonly TData[],
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown,
): ReactNode {
  const values = rows.map((row) => getCellValue(row, column));
  if (typeof column.aggregate === "function") return column.aggregate(values, rows);
  if (column.aggregate === "count") {
    return FORMAT.format(values.filter((v) => v !== null && v !== undefined).length);
  }

  // Missing and non-numeric cells are skipped; with none left there is no answer.
  // A loop, because spreading 100k values into Math.min overflows the stack.
  let total = 0;
  let size = 0;
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    total += value;
    size += 1;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  if (size === 0) return null;
  const result = { sum: total, avg: total / size, min, max }[column.aggregate!];
  return FORMAT.format(result);
}

export function getColumnLabel<TData>(columns: readonly ColumnDef<TData>[], id: string): string {
  const header = columns.find((column) => column.id === id)?.header;
  return typeof header === "string" ? header : id;
}

/**
 * Flattens rows into group headers followed by their rows, so grouped and plain
 * tables virtualize the same way. Groups appear in the order their first row does.
 */
export function groupRows<TData>(
  rows: readonly TData[],
  groupBy: readonly ColumnDef<TData>[],
  columns: readonly ColumnDef<TData>[],
  collapsed: ReadonlySet<string>,
  getCellValue: (row: TData, column: ColumnDef<TData>) => unknown,
): TableEntry<TData>[] {
  const entries: TableEntry<TData>[] = [];
  const aggregated = columns.filter((column) => column.aggregate !== undefined);

  const visit = (indexes: readonly number[], path: readonly string[]): void => {
    const column = groupBy[path.length];
    if (!column) {
      for (const index of indexes) entries.push({ type: "row", row: rows[index]!, index });
      return;
    }

    const groups = new Map<string, number[]>();
    for (const index of indexes) {
      const value = String(getCellValue(rows[index]!, column) ?? "");
      const group = groups.get(value);
      if (group) group.push(index);
      else groups.set(value, [index]);
    }

    for (const [value, members] of groups) {
      const nextPath = [...path, value];
      const key = JSON.stringify(nextPath);
      const expanded = !collapsed.has(key);
      const memberRows = members.map((index) => rows[index]!);
      entries.push({
        type: "group",
        key,
        columnId: column.id,
        value,
        depth: path.length,
        count: members.length,
        expanded,
        aggregates: new Map(aggregated.map((c) => [c.id, aggregate(c, memberRows, getCellValue)])),
      });
      if (expanded) visit(members, nextPath);
    }
  };

  visit(
    rows.map((_, index) => index),
    [],
  );
  return entries;
}

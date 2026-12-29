import { formatDateTimeInput } from "@punctul/shared/date";
import type { ColumnDef } from "../table-types";

export interface ExportToCSVOptions {
  /** Download filename (default: "table-export.csv"). */
  filename?: string;
  /** Include a header row built from column headers (default: true). */
  includeHeaders?: boolean;
  /** Field delimiter (default: ","). */
  delimiter?: string;
}

const FORMULA_PREFIX = /^[=+\-@\t\r\n]/;
const NUMERIC_LITERAL = /^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

/**
 * Escapes a single CSV field: quotes fields containing the delimiter, quotes
 * or newlines, and neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`).
 */
export function escapeCSVValue(value: unknown, delimiter = ","): string {
  let text: string;
  if (value === null || value === undefined) {
    text = "";
  } else if (value instanceof Date) {
    // Export the local wall clock, matching the cell the user sees. `toISOString`
    // shifts local-midnight dates to the previous day in positive UTC offsets.
    text = Number.isNaN(value.getTime()) ? "" : formatDateTimeInput(value, true);
  } else if (typeof value === "object") {
    try {
      text = JSON.stringify(value);
    } catch {
      text = String(value);
    }
  } else {
    text = String(value);
  }

  // Neutralize formula injection without corrupting numeric values: "-5" or
  // "+1.2e3" must stay numeric so other CSV readers/pivot tools keep them typed.
  if (FORMULA_PREFIX.test(text) && !NUMERIC_LITERAL.test(text)) {
    text = `'${text}`;
  }

  const needsQuotes = text.includes('"') || text.includes(delimiter) || /[\r\n]/.test(text);
  if (needsQuotes) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function getColumnHeader<TData>(column: ColumnDef<TData>): string {
  return typeof column.header === "string" ? column.header : column.id;
}

function getColumnValue<TData>(row: TData, column: ColumnDef<TData>): unknown {
  if (column.accessorFn) return column.accessorFn(row);
  if (column.accessorKey) return row[column.accessorKey];
  return "";
}

/**
 * Serializes rows into CSV text using the provided column definitions.
 * Pure and immutable — safe to call in tests or server contexts.
 */
export function toCSV<TData extends Record<string, unknown>>(
  rows: readonly TData[],
  columns: ColumnDef<TData>[],
  options: ExportToCSVOptions = {},
): string {
  const { includeHeaders = true, delimiter = "," } = options;
  const lines: string[] = [];

  if (includeHeaders) {
    lines.push(
      columns.map((column) => escapeCSVValue(getColumnHeader(column), delimiter)).join(delimiter),
    );
  }

  for (const row of rows) {
    lines.push(
      columns
        .map((column) => escapeCSVValue(getColumnValue(row, column), delimiter))
        .join(delimiter),
    );
  }

  return lines.join("\r\n");
}

/**
 * Triggers a client-side CSV download for the given rows. Zero-dependency:
 * builds a Blob and a temporary anchor. No-op outside the browser.
 */
export function exportToCSV<TData extends Record<string, unknown>>(
  rows: readonly TData[],
  columns: ColumnDef<TData>[],
  options: ExportToCSVOptions = {},
): void {
  if (typeof document === "undefined") return;

  const csv = toCSV(rows, columns, options);
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = options.filename ?? "table-export.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Defer revocation so WebKit has a chance to start the download first.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

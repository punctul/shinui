import { cn } from "@punctul/shared/style";
import { memo, type ReactNode } from "react";
import { getSampledIndices } from "../utils/chart-utils";

export interface ChartDataTableProps {
  /** Column headers; the first is the category axis, the rest are series. */
  columns: readonly string[];
  /** Row values; the first cell is rendered as the row header. */
  rows: readonly (readonly (string | number)[])[];
  /** Table caption / accessible summary. */
  caption?: ReactNode;
  className?: string | undefined;
  /** Maximum rows rendered; larger tables are sampled (default: 200). */
  maxRows?: number | undefined;
  /** Source row count when `rows` is already sampled. Defaults to rows.length. */
  totalRows?: number | undefined;
  /** Render the table visibly below the chart instead of only for AT. */
  visible?: boolean | undefined;
}

/**
 * Visually hidden semantic `<table>` mirroring a chart's data. Charts convey
 * values by geometry alone, which is inaccessible to screen readers and
 * keyboard users; this table exposes the same data as structured markup while
 * staying out of the visual layout (`.shin-sr-text`).
 *
 * Large series are sampled so the accessibility mirror cannot dominate the
 * DOM; the caption records how many source rows were shown.
 */
export const ChartDataTable = memo(function ChartDataTableBase({
  columns,
  rows,
  caption,
  className,
  maxRows = 200,
  totalRows = rows.length,
  visible = false,
}: ChartDataTableProps) {
  if (columns.length === 0 || rows.length === 0) {
    return null;
  }

  const limit = Math.max(2, Math.floor(maxRows));
  const displayedRows =
    rows.length > limit ? getSampledIndices(rows.length, limit).map((index) => rows[index]!) : rows;
  const cappedNote =
    totalRows > displayedRows.length
      ? `showing ${displayedRows.length} of ${totalRows} data points`
      : "";

  const hasCaption = caption !== undefined && caption !== null;
  const resolvedCaption = hasCaption ? (
    <>
      {caption}
      {cappedNote ? ` (${cappedNote})` : ""}
    </>
  ) : cappedNote ? (
    `(${cappedNote})`
  ) : undefined;

  const table = (
    <table
      className={cn(visible ? undefined : "shin-sr-text", "shin-chart-data-table", className)}
      data-visible={visible ? "true" : undefined}
    >
      {resolvedCaption ? <caption>{resolvedCaption}</caption> : null}
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={`col-${index}`} scope="col" data-axis={index === 0 ? "category" : "value"}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {displayedRows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) =>
              cellIndex === 0 ? (
                <th key={cellIndex} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={cellIndex}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (!visible) return table;
  const scrollLabel =
    typeof caption === "string" && caption.trim() ? caption.trim() : "Chart data table";
  return (
    <section
      className="shin-chart-data-table-scroll"
      role="region"
      aria-label={scrollLabel}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable table regions need a keyboard focus stop (WCAG 2.1.1)
      tabIndex={0}
    >
      {table}
    </section>
  );
});

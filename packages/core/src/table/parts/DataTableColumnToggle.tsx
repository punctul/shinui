"use client";

import { cn } from "@punctul/shared/style";
import { Button } from "../../button";
import { Checkbox } from "../../checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "../../popover";
import type { ColumnDef } from "../table-types";

export interface DataTableColumnToggleProps<TData extends Record<string, unknown>> {
  /** Full column definitions (hidden ones included). */
  columns: ColumnDef<TData>[];
  /** Currently hidden column ids. */
  hiddenColumns: Set<string>;
  /** Toggles a column's visibility. */
  onToggleColumn: (columnId: string) => void;
  /** Summary text (default: "Columns"). */
  label?: string;
  className?: string;
}

/**
 * ShinUI DataTableColumnToggle.
 * Popover disclosure built from the shared Popover, Button and Checkbox
 * primitives with a grouped checkbox list. Accepts callbacks, so it must live
 * inside a client boundary; the surrounding table markup can stay
 * server-rendered.
 */
export function DataTableColumnToggle<TData extends Record<string, unknown>>({
  columns,
  hiddenColumns,
  onToggleColumn,
  label = "Columns",
  className,
}: DataTableColumnToggleProps<TData>) {
  return (
    <div className={cn("shin-table-column-toggle", className)}>
      <Popover placement="bottom-end">
        <PopoverTrigger
          render={
            <Button variant="outline" density="compact">
              {label}
              <span aria-hidden="true">▾</span>
            </Button>
          }
        />
        <PopoverContent aria-label={label} autoFocus className="shin-table-column-toggle-menu">
          <fieldset aria-label={label} className="shin-table-column-toggle-list">
            {columns.map((column) => {
              const visible = !hiddenColumns.has(column.id);
              const columnLabel = typeof column.header === "string" ? column.header : column.id;

              return (
                <Checkbox
                  key={column.id}
                  density="compact"
                  checked={visible}
                  onCheckedChange={() => onToggleColumn(column.id)}
                  label={columnLabel}
                />
              );
            })}
          </fieldset>
        </PopoverContent>
      </Popover>
    </div>
  );
}

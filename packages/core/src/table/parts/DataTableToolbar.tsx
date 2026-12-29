"use client";

import type { ReactNode } from "react";
import { Input } from "../../input";

interface DataTableToolbarFilter {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}

interface DataTableToolbarProps {
  filter?: DataTableToolbarFilter | undefined;
  resultCount?: ReactNode | undefined;
  actions?: ReactNode | undefined;
}

/**
 * Toolbar above the DataTable. Filtering, result status, and custom actions are
 * independent so column visibility (or an export button) can render without
 * enabling the search field.
 */
export function DataTableToolbar({ filter, resultCount, actions }: DataTableToolbarProps) {
  return (
    <div className="shin-table-toolbar">
      {filter && (
        <div className="shin-table-toolbar-filter">
          <Input
            type="search"
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            placeholder={filter.placeholder}
            density="compact"
            className="shin-table-search-input"
            aria-label={filter.label}
          />
        </div>
      )}
      {(actions || resultCount !== undefined) && (
        <div className="shin-table-toolbar-actions">
          {actions}
          {resultCount !== undefined && (
            <div className="shin-table-toolbar-count" role="status">
              {resultCount}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

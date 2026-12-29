"use client";

import type { MouseEvent, ReactNode } from "react";
import type { SortDirection } from "../table-types";

interface DataTableSortTriggerProps {
  headerContent: ReactNode;
  isSorted: boolean;
  sortDirection: SortDirection | null;
  sortPriority: number;
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** Sort button with the direction/priority affordances used by DataTable. */
export function DataTableSortTrigger({
  headerContent,
  isSorted,
  sortDirection,
  sortPriority,
  label,
  onClick,
}: DataTableSortTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shin-table-sort-trigger"
      data-active={isSorted ? "true" : undefined}
      aria-label={label}
    >
      <span>{headerContent}</span>
      <span
        className="shin-table-sort-icon"
        data-direction={sortDirection ?? "none"}
        aria-hidden="true"
      >
        {sortDirection ? (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        ) : (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m7 15 5 5 5-5" />
            <path d="m7 9 5-5 5 5" />
          </svg>
        )}
      </span>
      {sortPriority > 0 && (
        <span className="shin-table-sort-priority" aria-hidden="true">
          {sortPriority}
        </span>
      )}
    </button>
  );
}

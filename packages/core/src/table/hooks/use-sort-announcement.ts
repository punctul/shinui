"use client";

import { useEffect, useRef, useState } from "react";
import type { DataTableLabels } from "../data-table-types";
import type { ColumnDef, SortDescriptor } from "../table-types";

interface UseSortAnnouncementOptions<TData> {
  sortDescriptors: SortDescriptor[];
  visibleColumns: ColumnDef<TData>[];
  labels: DataTableLabels | undefined;
}

/** Polite live-region announcement for sort changes. */
export function useSortAnnouncement<TData>({
  sortDescriptors,
  visibleColumns,
  labels,
}: UseSortAnnouncementOptions<TData>) {
  const sortSignature = sortDescriptors.map((s) => `${s.columnId}:${s.direction}`).join(",");
  const prevSortSignatureRef = useRef(sortSignature);
  const [sortAnnouncement, setSortAnnouncement] = useState("");
  const sortColumnsRef = useRef(visibleColumns);
  sortColumnsRef.current = visibleColumns;
  const sortStatusLabelRef = useRef(labels?.sortStatus);
  sortStatusLabelRef.current = labels?.sortStatus;

  useEffect(() => {
    if (prevSortSignatureRef.current === sortSignature) {
      return;
    }
    prevSortSignatureRef.current = sortSignature;
    const customStatus = sortStatusLabelRef.current?.(sortDescriptors);
    if (customStatus !== undefined) {
      setSortAnnouncement(customStatus);
      return;
    }
    if (sortDescriptors.length === 0) {
      setSortAnnouncement("Sorting cleared");
      return;
    }
    const summary = sortDescriptors
      .map((desc) => {
        const col = sortColumnsRef.current.find((c) => c.id === desc.columnId);
        const label = col && typeof col.header === "string" ? col.header : desc.columnId;
        return `${label} ${desc.direction === "asc" ? "ascending" : "descending"}`;
      })
      .join(", ");
    setSortAnnouncement(`Sorted by ${summary}`);
  }, [sortDescriptors, sortSignature]);

  return sortAnnouncement;
}

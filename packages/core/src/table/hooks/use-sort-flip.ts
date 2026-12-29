"use client";

import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useEffect, useRef } from "react";
import type { SortDescriptor } from "../table-types";

interface UseSortFlipOptions {
  animateSort: boolean;
  virtualized: boolean;
  reducedMotion: boolean;
  sortDescriptors: SortDescriptor[];
  debouncedFilter: string;
  /** Commit triggers: their identity changes re-snapshot offsets without animating. */
  expandedKeys: ReadonlySet<string | number>;
  closingRowIds: ReadonlySet<string | number>;
  rows: readonly unknown[];
}

/**
 * Sort FLIP engine (opt-in `animateSort`). On each sort/filter commit, rows are
 * inverted by their old-vs-new vertical offset and released on the next frame
 * so the CSS `transform` transition glides them into place. The state lives in
 * refs; the layout effect re-snapshots silently when a commit was not caused by
 * a sort/filter change.
 *
 * The inverse offset lives on the row's CELLS, never on the `<tr>`: CSS
 * transforms are not rendered on `display: table-row` boxes in Chromium or
 * WebKit (row transforms only work in Firefox), so a row-level transform
 * animates nothing for most users.
 */
export function useSortFlip({
  animateSort,
  virtualized,
  reducedMotion,
  sortDescriptors,
  debouncedFilter,
  expandedKeys,
  closingRowIds,
  rows,
}: UseSortFlipOptions) {
  const tableWrapperRef = useRef<HTMLDivElement>(null);
  const sortSignatureRef = useRef("");
  const rowOffsetsRef = useRef(new Map<string, number>());
  /** Pending per-row release frames, canceled when a new pass re-inverts. */
  const releaseFramesRef = useRef(new Map<string, number>());

  useIsomorphicLayoutEffect(() => {
    if (!animateSort || virtualized || reducedMotion) return;
    const root = tableWrapperRef.current;
    if (!root) return;

    // Sort/filter pipeline signature. The gate lets unrelated commits (page
    // changes, data refreshes, expansion) refresh offsets without animating.
    const signature = `${sortDescriptors
      .map((descriptor) => `${descriptor.columnId}:${descriptor.direction}`)
      .join("\u0001")}\u0000${debouncedFilter}`;
    const shouldAnimate = sortSignatureRef.current !== signature;
    sortSignatureRef.current = signature;

    const rowEls = root.querySelectorAll<HTMLTableRowElement>("tbody tr[data-row-id]");
    const liveIds = new Set<string>();
    const nextOffsets = new Map<string, number>();

    // All reads before all writes: every offsetTop read is served by the one
    // flush of the commit's layout instead of invalidating between rows.
    for (const el of rowEls) {
      const id = el.dataset.rowId;
      if (id === undefined) continue;
      liveIds.add(id);
      nextOffsets.set(id, el.offsetTop);
    }

    for (const el of rowEls) {
      const id = el.dataset.rowId;
      if (id === undefined) continue;
      const next = nextOffsets.get(id);
      const prev = rowOffsetsRef.current.get(id);
      if (next === undefined) continue;
      rowOffsetsRef.current.set(id, next);
      if (!shouldAnimate || prev === undefined || prev === next) continue;

      // A pending release from the previous pass would clear the fresh
      // inversion mid-flight; cancel it so only the newest deltas are live.
      const pendingFrame = releaseFramesRef.current.get(id);
      if (pendingFrame !== undefined) {
        cancelAnimationFrame(pendingFrame);
        releaseFramesRef.current.delete(id);
      }
      const inverse = `translateY(${prev - next}px)`;
      // Includes selection/expander cells: every box of the row must move.
      for (const cell of el.cells) {
        cell.style.transition = "none";
        cell.style.transform = inverse;
      }
      const releaseFrame = requestAnimationFrame(() => {
        releaseFramesRef.current.delete(id);
        for (const cell of el.cells) {
          cell.style.transition = "";
          cell.style.transform = "";
        }
      });
      releaseFramesRef.current.set(id, releaseFrame);
    }

    /*
     * Commit the inversion to the style system before releasing. CSS
     * transitions compare the previous style recalc ("before-change style")
     * against the next one; without this flush the release runs against the
     * last recalc — which never saw `translateY(Δ)` — so before == after and
     * the rows snap without animating. One intentional reflow per sort.
     */
    void root.offsetHeight;

    // Purge removed rows and cancel their pending releases.
    for (const [id, frame] of releaseFramesRef.current) {
      if (liveIds.has(id)) continue;
      cancelAnimationFrame(frame);
      releaseFramesRef.current.delete(id);
    }
    for (const id of rowOffsetsRef.current.keys()) {
      if (!liveIds.has(id)) rowOffsetsRef.current.delete(id);
    }
  }, [
    animateSort,
    virtualized,
    sortDescriptors,
    debouncedFilter,
    expandedKeys,
    closingRowIds,
    rows,
    reducedMotion,
  ]);

  // Cancel still-pending releases on unmount so detached cells never burn a
  // timer after the table is gone.
  useEffect(() => {
    const frames = releaseFramesRef.current;
    return () => {
      for (const frame of frames.values()) {
        cancelAnimationFrame(frame);
      }
      frames.clear();
    };
  }, []);

  return tableWrapperRef;
}

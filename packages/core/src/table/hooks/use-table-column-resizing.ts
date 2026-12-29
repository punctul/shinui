"use client";

import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { isRtlElement } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ColumnDef } from "../table-types";
import { measureColumnFitWidth } from "../utils/fit-content";
import { DEFAULT_COLUMN_WIDTH } from "../utils/table-constants";

/** Pixels a column grows/shrinks per Arrow key press while resizing by keyboard. */
const RESIZE_KEYBOARD_STEP = 16;
/** Pixels per Arrow key press with Shift held (coarse resize). */
const RESIZE_KEYBOARD_STEP_LARGE = 64;

interface UseTableColumnResizingOptions<TData> {
  columns: ColumnDef<TData>[];
  columnsRef: RefObject<ColumnDef<TData>[]>;
  columnsSignature: string;
  columnMap: Map<string, ColumnDef<TData>>;
  columnWidths: Map<string, number> | undefined;
  defaultColumnWidths: Map<string, number> | undefined;
  onColumnWidthsChange: ((widths: Map<string, number>) => void) | undefined;
}

/**
 * Column width state, reconciliation, and pointer/keyboard resize gestures for
 * `useDataTable`. Widths commit as whole pixels so `aria-valuenow`, persistence
 * and layout agree exactly.
 */
export function useTableColumnResizing<TData>({
  columns,
  columnsRef,
  columnsSignature,
  columnMap,
  columnWidths: controlledColumnWidths,
  defaultColumnWidths,
  onColumnWidthsChange,
}: UseTableColumnResizingOptions<TData>) {
  const [columnWidths, setColumnWidths] = useControllableState<Map<string, number>>({
    value: controlledColumnWidths,
    defaultValue: () => {
      const initial = new Map<string, number>();
      for (const column of columns) {
        if (column.width !== undefined) initial.set(column.id, column.width);
      }
      // Explicit defaults (e.g. restored session widths) win over declared ones.
      for (const [id, width] of defaultColumnWidths ?? []) initial.set(id, width);
      return initial;
    },
    onChange: onColumnWidthsChange,
  });

  // Reconcile widths when the column set changes (dynamic/async columns):
  // new columns adopt their declared width, changed declared widths override a
  // stored (user-resized) value, and removed columns stop leaking. The ref is
  // seeded with the current declarations so the first run does not snap
  // `defaultColumnWidths` back to the declared widths.
  const declaredWidthsRef = useRef<Map<string, number | undefined> | null>(null);
  if (declaredWidthsRef.current === null) {
    declaredWidthsRef.current = new Map(columns.map((column) => [column.id, column.width]));
  }
  const isControlledWidths = controlledColumnWidths !== undefined;
  useEffect(() => {
    void columnsSignature;
    const cols = columnsRef.current;
    const columnIds = new Set(cols.map((column) => column.id));
    const declared = declaredWidthsRef.current ?? new Map<string, number | undefined>();
    const setEntries = new Map<string, number>();
    const missingEnsure = new Map<string, number>();
    const removedOverrides = new Set<string>();

    for (const column of cols) {
      const previousDeclared = declared.get(column.id);
      if (column.width !== undefined) {
        if (previousDeclared !== column.width) {
          setEntries.set(column.id, column.width);
        } else if (!isControlledWidths) {
          missingEnsure.set(column.id, column.width);
        }
      } else if (previousDeclared !== undefined) {
        // Declared width was removed — drop the stored override.
        removedOverrides.add(column.id);
      }
      declared.set(column.id, column.width);
    }

    for (const id of Array.from(declared.keys())) {
      if (!columnIds.has(id)) {
        declared.delete(id);
      }
    }

    setColumnWidths((prev) => {
      const next = new Map(prev);
      let changed = false;

      for (const [id, width] of setEntries) {
        if (next.get(id) !== width) {
          next.set(id, width);
          changed = true;
        }
      }
      for (const [id, width] of missingEnsure) {
        if (!next.has(id)) {
          next.set(id, width);
          changed = true;
        }
      }
      for (const id of removedOverrides) {
        if (next.delete(id)) {
          changed = true;
        }
      }
      for (const id of Array.from(next.keys())) {
        if (!columnIds.has(id)) {
          next.delete(id);
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, [columnsSignature, isControlledWidths, setColumnWidths, columnsRef]);

  // Pointer-capture column resizing. Widths are previewed imperatively on the
  // header cell during the drag (no row re-render per move; writes coalesced to
  // one per animation frame) and committed to React state once on release.
  interface ActiveResizeState {
    columnId: string;
    startX: number;
    startWidth: number;
    /** Inline width before the drag, restored on pointercancel. */
    startStyleWidth: string;
    lastWidth: number;
    /** Column edge grows to the visually-left in RTL; the drag delta flips. */
    rtl: boolean;
    pointerId: number | undefined;
    /** Pending preview frame (null when no write is scheduled). */
    frame: number | null;
    detach: (() => void) | null;
    /** Sticky siblings whose inline inset shifts while the preview width changes. */
    shiftedSticky: {
      element: HTMLElement;
      property: "insetInlineStart" | "insetInlineEnd";
      base: number;
      original: string;
    }[];
  }
  const activeResizeRef = useRef<ActiveResizeState | null>(null);
  const [resizingColumnId, setResizingColumnId] = useState<string | null>(null);

  // A drag that never receives pointerup/pointercancel (unmount mid-drag) must
  // not leave the fallback window listeners or a pending rAF write alive.
  useEffect(() => {
    const active = activeResizeRef;
    return () => {
      if (active.current?.frame !== null && active.current?.frame !== undefined) {
        cancelAnimationFrame(active.current.frame);
      }
      active.current?.detach?.();
      active.current = null;
    };
  }, []);

  /**
   * RTL flips the resize edge: the handle sits on the inline-end (the visually
   * left side in `dir="rtl"`), so a drag toward the left widens the column.
   */
  const isRtl = useCallback((element: HTMLElement | null): boolean => isRtlElement(element), []);

  const getResizeBounds = useCallback(
    (columnId: string): { min: number; max: number } => {
      const col = columnMap.get(columnId);
      return { min: col?.minWidth ?? 60, max: col?.maxWidth ?? 800 };
    },
    [columnMap],
  );

  const commitColumnWidth = useCallback(
    (columnId: string, width: number) => {
      const rounded = Math.round(width);
      setColumnWidths((prev) => {
        if (prev.get(columnId) === rounded) return prev;
        return new Map(prev).set(columnId, rounded);
      });
    },
    [setColumnWidths],
  );

  const applyPreviewWidth = useCallback(
    (active: ActiveResizeState, target: HTMLElement | null, width: number) => {
      const rounded = String(Math.round(width));
      target?.setAttribute?.("aria-valuenow", rounded);
      const head = target?.closest?.("th");
      if (!head) return;
      head.style.width = `${width}px`;
      // Shift downstream sticky columns by the same delta so their committed
      // insets do not overlap the resized column until pointerup commits.
      const delta = width - active.startWidth;
      for (const sticky of active.shiftedSticky) {
        sticky.element.style[sticky.property] = `${Math.round(sticky.base + delta)}px`;
      }
    },
    [],
  );

  const moveResize = useCallback(
    (clientX: number, target: HTMLElement | null) => {
      const active = activeResizeRef.current;
      if (!active) return;
      const { min, max } = getResizeBounds(active.columnId);
      const delta = clientX - active.startX;
      const nextWidth = Math.round(
        clamp(active.startWidth + (active.rtl ? -delta : delta), min, max),
      );
      active.lastWidth = nextWidth;
      // Coalesce to one layout write per animation frame; the latest width
      // always wins because the write re-reads `active.lastWidth`.
      if (active.frame !== null) return;
      active.frame = requestAnimationFrame(() => {
        active.frame = null;
        if (activeResizeRef.current !== active) return; // drag settled first
        applyPreviewWidth(active, target, active.lastWidth);
      });
    },
    [getResizeBounds, applyPreviewWidth],
  );

  const finishResize = useCallback(
    (target: HTMLElement | null, cancelled: boolean) => {
      const active = activeResizeRef.current;
      if (!active) return;
      activeResizeRef.current = null;
      setResizingColumnId(null);
      if (active.frame !== null) {
        cancelAnimationFrame(active.frame);
        active.frame = null;
      }
      active.detach?.();
      for (const sticky of active.shiftedSticky) {
        sticky.element.style[sticky.property] = sticky.original;
      }

      const pointerId = active.pointerId;
      if (target && pointerId !== undefined && target.hasPointerCapture?.(pointerId)) {
        try {
          target.releasePointerCapture(pointerId);
        } catch {
          // The pointer was already released; ignore.
        }
      }

      if (cancelled) {
        // Restore the pre-drag inline width; nothing was committed to state.
        target?.setAttribute?.("aria-valuenow", String(Math.round(active.startWidth)));
        const head = target?.closest?.("th");
        if (head) {
          head.style.width = active.startStyleWidth;
        }
        return;
      }
      const unchanged = Math.round(active.lastWidth) === Math.round(active.startWidth);
      if (isControlledWidths || unchanged) {
        const head = target?.closest?.("th");
        if (head) {
          head.style.width = active.startStyleWidth;
        }
      }
      if (unchanged) return;
      commitColumnWidth(active.columnId, active.lastWidth);
    },
    [commitColumnWidth, isControlledWidths],
  );

  const handleResizePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, columnId: string, currentWidth: number) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      if (activeResizeRef.current) {
        if (activeResizeRef.current.frame !== null) {
          cancelAnimationFrame(activeResizeRef.current.frame);
        }
        activeResizeRef.current.detach?.();
        activeResizeRef.current = null;
      }

      const target = e.currentTarget ?? (e.target as HTMLElement | null);
      const head = target?.closest?.("th") ?? null;

      // An undeclared-width column is laid out by the browser (fixed table
      // layout distributes the available width), so the 150px fallback is not
      // the real box. Start from the measured header width or the first drag
      // would collapse the column to the fallback plus the pointer delta.
      const measuredWidth = head?.getBoundingClientRect?.().width ?? 0;
      const hasInlineWidth = Boolean(head?.style.width);
      const startWidth = !hasInlineWidth && measuredWidth > 0 ? measuredWidth : currentWidth;

      const stickyProperty: "insetInlineStart" | "insetInlineEnd" | null = head?.style
        .insetInlineStart
        ? "insetInlineStart"
        : head?.style.insetInlineEnd
          ? "insetInlineEnd"
          : null;
      const shiftedSticky: ActiveResizeState["shiftedSticky"] = [];
      if (head && stickyProperty) {
        const baseOffset = Number.parseFloat(head.style[stickyProperty]);
        const table = head.closest("table");
        if (table && Number.isFinite(baseOffset)) {
          for (const cell of table.querySelectorAll<HTMLElement>("th, td")) {
            const original = cell.style[stickyProperty];
            if (!original) continue;
            const offset = Number.parseFloat(original);
            if (Number.isFinite(offset) && offset > baseOffset) {
              shiftedSticky.push({
                element: cell,
                property: stickyProperty,
                base: offset,
                original,
              });
            }
          }
        }
      }

      let captured = false;
      try {
        target?.setPointerCapture?.(e.pointerId);
        captured = Boolean(target?.hasPointerCapture?.(e.pointerId));
      } catch {
        captured = false;
      }

      const active: ActiveResizeState = {
        columnId,
        startX: e.clientX,
        startWidth,
        startStyleWidth: head?.style.width ?? "",
        lastWidth: startWidth,
        rtl: isRtl(target),
        pointerId: e.pointerId,
        frame: null,
        detach: null,
        shiftedSticky,
      };

      // Fallback when pointer capture is unavailable (older engines / non-DOM
      // targets): keep tracking the drag on the window so it can't get stuck.
      if (!captured && typeof window !== "undefined") {
        const isSamePointer = (ev: PointerEvent) =>
          active.pointerId === undefined ||
          ev.pointerId === undefined ||
          ev.pointerId === active.pointerId;
        const onMove = (ev: PointerEvent) => {
          if (!isSamePointer(ev)) return;
          moveResize(ev.clientX, target);
        };
        const onUp = (ev: PointerEvent) => {
          if (!isSamePointer(ev)) return;
          finishResize(target, false);
        };
        const onCancel = (ev: PointerEvent) => {
          if (!isSamePointer(ev)) return;
          finishResize(target, true);
        };
        const detach = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onCancel);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onCancel);
        active.detach = detach;
      }

      activeResizeRef.current = active;
      setResizingColumnId(columnId);
    },
    [finishResize, moveResize, isRtl],
  );

  const handleResizePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const active = activeResizeRef.current;
      if (!active) return;
      // Ignore a second concurrent pointer driving the same drag.
      if (
        active.pointerId !== undefined &&
        e.pointerId !== undefined &&
        e.pointerId !== active.pointerId
      ) {
        return;
      }
      moveResize(e.clientX, e.currentTarget ?? (e.target as HTMLElement | null));
    },
    [moveResize],
  );

  const handleResizePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const active = activeResizeRef.current;
      if (!active) return;
      if (
        active.pointerId !== undefined &&
        e.pointerId !== undefined &&
        e.pointerId !== active.pointerId
      ) {
        return;
      }
      finishResize(e.currentTarget ?? (e.target as HTMLElement | null), false);
    },
    [finishResize],
  );

  const handleResizePointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const active = activeResizeRef.current;
      if (!active) return;
      if (
        active.pointerId !== undefined &&
        e.pointerId !== undefined &&
        e.pointerId !== active.pointerId
      ) {
        return;
      }
      // Cancel reverts the preview instead of committing it.
      finishResize(e.currentTarget ?? (e.target as HTMLElement | null), true);
    },
    [finishResize],
  );

  const handleResizeKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>, columnId: string, currentWidth: number) => {
      const { min, max } = getResizeBounds(columnId);
      // Shift = coarse step. RTL flips the arrow keys like a slider in RTL:
      // ArrowRight narrows (the edge moves right), ArrowLeft widens.
      const step = e.shiftKey ? RESIZE_KEYBOARD_STEP_LARGE : RESIZE_KEYBOARD_STEP;
      const direction = isRtl(e.currentTarget ?? null) ? -1 : 1;
      // Mirror pointerdown: an undeclared-width column starts from its rendered
      // header width rather than the shared fallback.
      const head = e.currentTarget?.closest?.("th") ?? null;
      const measured = head?.getBoundingClientRect?.().width ?? 0;
      const baseWidth = !head?.style.width && measured > 0 ? measured : currentWidth;
      let next: number | null = null;
      if (e.key === KEYS.ArrowRight) {
        next = baseWidth + step * direction;
      } else if (e.key === KEYS.ArrowLeft) {
        next = baseWidth - step * direction;
      } else if (e.key === KEYS.Home) {
        next = min;
      } else if (e.key === KEYS.End) {
        next = max;
      }
      if (next === null) return;
      e.preventDefault();
      const clamped = Math.round(clamp(next, min, max));
      commitColumnWidth(columnId, clamped);
      e.currentTarget?.setAttribute?.("aria-valuenow", String(clamped));
    },
    [getResizeBounds, commitColumnWidth, isRtl],
  );

  const handleResizeDoubleClick = useCallback(
    (columnId: string, head?: HTMLElement | null) => {
      const { min, max } = getResizeBounds(columnId);
      const column = columnMap.get(columnId);
      const declared = column?.width ?? DEFAULT_COLUMN_WIDTH;
      let next = Math.round(clamp(declared, min, max));
      // Default gesture is auto-fit: measure the widest visible cell and clamp
      // to the declared bounds. Falls back to the declared width when the
      // column cannot be measured (no canvas, detached header).
      if ((column?.resizeMode ?? "fit-content") === "fit-content") {
        const measured = measureColumnFitWidth(head ?? null);
        if (measured !== null) next = Math.round(clamp(Math.ceil(measured), min, max));
      }
      commitColumnWidth(columnId, next);
      head?.querySelector?.('[role="separator"]')?.setAttribute("aria-valuenow", String(next));
    },
    [columnMap, getResizeBounds, commitColumnWidth],
  );

  return {
    columnWidths,
    setColumnWidths,
    resizingColumnId,
    handleResizePointerDown,
    handleResizePointerMove,
    handleResizePointerUp,
    handleResizePointerCancel,
    handleResizeKeyDown,
    handleResizeDoubleClick,
  };
}

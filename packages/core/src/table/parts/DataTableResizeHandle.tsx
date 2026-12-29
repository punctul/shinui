"use client";

import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

interface DataTableResizeHandleProps {
  label: string;
  width: number;
  minWidth: number;
  maxWidth: number;
  active: boolean;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onDoubleClick: (event: MouseEvent<HTMLDivElement>) => void;
}

/** Pointer/keyboard column resize handle used by the DataTable header. */
export function DataTableResizeHandle({
  label,
  width,
  minWidth,
  maxWidth,
  active,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onDoubleClick,
}: DataTableResizeHandleProps) {
  return (
    /* biome-ignore lint/a11y/useSemanticElements: focusable resize handle; <hr> cannot host pointer/keyboard resizing */
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      tabIndex={0}
      data-active={active ? "true" : undefined}
      className="shin-table-resizer"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onKeyDown={onKeyDown}
      onDoubleClick={onDoubleClick}
    />
  );
}

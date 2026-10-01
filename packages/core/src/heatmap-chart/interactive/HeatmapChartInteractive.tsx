"use client";

import { useDismiss } from "@punctul/primitives/a11y";
import { KEYS } from "@punctul/shared/constants";
import { cn } from "@punctul/shared/style";
import { type FocusEvent, type KeyboardEvent, useRef, useState } from "react";
import { ChartTooltip } from "../../chart/ChartTooltip";
import type { ChartTooltipData } from "../../chart/types";
import { HeatmapChart, type HeatmapChartProps } from "../HeatmapChart";

export interface HeatmapChartInteractiveProps extends HeatmapChartProps {
  /** Show the hover/tap tooltip (default: true). */
  tooltip?: boolean | undefined;
  /** Custom value formatter for the tooltip. */
  formatValue?: ((value: number) => string) | undefined;
}

/**
 * Client heatmap wrapper. The static `HeatmapChart` stays a 0 KB server
 * component; this entry adds pointer/touch inspection and reuses the shared
 * `ChartTooltip` surface (same dimensions, collision clamp, and live region as
 * every other chart).
 */
export function HeatmapChartInteractive({
  tooltip = true,
  formatValue = (value) => String(value),
  className,
  onKeyDown,
  onBlur,
  ...props
}: HeatmapChartInteractiveProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeCellRef = useRef<SVGRectElement | null>(null);
  const [tooltipData, setTooltipData] = useState<ChartTooltipData | null>(null);

  const clearCellFocus = () => {
    if (activeCellRef.current) {
      activeCellRef.current.removeAttribute("data-focused");
      activeCellRef.current = null;
    }
  };

  const clearInspection = () => {
    clearCellFocus();
    setTooltipData(null);
  };

  const showCell = (cell: SVGRectElement) => {
    if (!tooltip) return;

    // ChartTooltip projects viewBox → stage pixels through the SVG CTM, so pass
    // the cell center in viewBox units rather than client coordinates.
    const x = Number(cell.getAttribute("x") ?? 0) + Number(cell.getAttribute("width") ?? 0) / 2;
    const y = Number(cell.getAttribute("y") ?? 0) + Number(cell.getAttribute("height") ?? 0) / 2;
    const value = Number(cell.dataset.cellValue ?? 0);

    setTooltipData({
      x,
      y,
      title: `${cell.dataset.cellX ?? ""}, ${cell.dataset.cellY ?? ""}`,
      items: [
        {
          label: "Value",
          value: formatValue(value),
          color: cell.dataset.cellColor,
        },
      ],
    });
  };

  const focusCell = (cell: SVGRectElement) => {
    if (activeCellRef.current && activeCellRef.current !== cell) {
      activeCellRef.current.removeAttribute("data-focused");
    }
    cell.setAttribute("data-focused", "true");
    activeCellRef.current = cell;
    showCell(cell);
  };

  const findCell = (target: EventTarget | null): SVGRectElement | null => {
    const element = target as Element | null;
    return element?.closest<SVGRectElement>("[data-heatmap-cell]") ?? null;
  };

  const handleCellMove = (event: { target: EventTarget | null }) => {
    if (!tooltip) return;
    const cell = findCell(event.target);
    // Keep tooltip steady across inter-cell gaps; container leave clears it.
    if (!cell) return;
    clearCellFocus();
    showCell(cell);
  };

  const handlePointerDown = (event: { target: EventTarget | null }) => {
    if (!tooltip) return;
    const cell = findCell(event.target);
    if (cell) {
      clearCellFocus();
      showCell(cell);
      return;
    }
    clearInspection();
  };

  const handleSvgKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !tooltip) return;

    const container = containerRef.current;
    if (!container) return;
    const cells = Array.from(container.querySelectorAll<SVGRectElement>("[data-heatmap-cell]"));
    if (cells.length === 0) return;

    let maxRow = 0;
    let maxCol = 0;
    for (const cell of cells) {
      const r = Number(cell.dataset.rowIndex ?? 0);
      const c = Number(cell.dataset.colIndex ?? 0);
      if (r > maxRow) maxRow = r;
      if (c > maxCol) maxCol = c;
    }

    const current = activeCellRef.current;
    const curRow = current ? Number(current.dataset.rowIndex ?? 0) : 0;
    const curCol = current ? Number(current.dataset.colIndex ?? 0) : 0;

    let targetRow: number | null = null;
    let targetCol: number | null = null;

    if (event.key === KEYS.ArrowRight) {
      event.preventDefault();
      if (!current) {
        targetRow = 0;
        targetCol = 0;
      } else {
        targetRow = curRow;
        targetCol = Math.min(maxCol, curCol + 1);
      }
    } else if (event.key === KEYS.ArrowLeft) {
      event.preventDefault();
      if (!current) {
        targetRow = maxRow;
        targetCol = maxCol;
      } else {
        targetRow = curRow;
        targetCol = Math.max(0, curCol - 1);
      }
    } else if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      if (!current) {
        targetRow = 0;
        targetCol = 0;
      } else {
        targetRow = Math.min(maxRow, curRow + 1);
        targetCol = curCol;
      }
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      if (!current) {
        targetRow = maxRow;
        targetCol = maxCol;
      } else {
        targetRow = Math.max(0, curRow - 1);
        targetCol = curCol;
      }
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      targetRow = 0;
      targetCol = 0;
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      targetRow = maxRow;
      targetCol = maxCol;
    } else if (event.key === KEYS.Escape) {
      event.preventDefault();
      clearInspection();
      return;
    } else {
      return;
    }

    const nextCell =
      cells.find(
        (el) =>
          Number(el.dataset.rowIndex ?? 0) === targetRow &&
          Number(el.dataset.colIndex ?? 0) === targetCol,
      ) ?? cells[0];
    if (nextCell) focusCell(nextCell);
  };

  const handleSvgBlur = (event: FocusEvent<SVGSVGElement>) => {
    onBlur?.(event);
    clearInspection();
  };

  // Touch taps have no hover, so a tapped tooltip stays pinned until the next
  // pointerdown outside the chart.
  useDismiss({
    ref: containerRef,
    enabled: tooltip && tooltipData !== null,
    escapeKey: false,
    onDismiss: clearInspection,
  });

  return (
    <div
      ref={containerRef}
      className={cn("shin-heatmap-chart-interactive", className)}
      style={props.fullWidth ? { width: "100%" } : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handleCellMove}
      onPointerCancel={clearInspection}
      onPointerLeave={(event) => {
        // Touch lift emits pointerleave; keep the tapped inspection open.
        if (event.pointerType !== "touch") clearInspection();
      }}
    >
      <HeatmapChart
        tabIndex={tooltip ? 0 : undefined}
        aria-keyshortcuts={
          tooltip ? "ArrowUp ArrowDown ArrowLeft ArrowRight Home End Escape" : undefined
        }
        {...props}
        onKeyDown={handleSvgKeyDown}
        onBlur={handleSvgBlur}
      />
      <ChartTooltip data={tooltipData} />
    </div>
  );
}

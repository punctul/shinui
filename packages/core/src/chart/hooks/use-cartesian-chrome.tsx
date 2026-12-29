"use client";

import { clamp } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import { useId, useMemo } from "react";
import { ChartDataTable } from "../parts/ChartDataTable";
import { ChartLegend, type ChartLegendProps } from "../parts/ChartLegend";
import { resolveSeriesDash } from "../parts/ChartPattern";
import {
  type ChartBrushLabels,
  type ChartDataPoint,
  type ChartPadding,
  type ChartSeries,
  DEFAULT_SERIES_COLORS,
} from "../types";
import { useSyncChartIndex } from "../utils/chart-sync";
import { buildChartDataTable } from "../utils/chart-utils";
import { useChartBrush } from "./use-chart-brush";
import type { useChartInteraction } from "./use-chart-interaction";
import { useChartSyncPublisher } from "./use-chart-sync-publisher";

type ChartBrushDomain = [number, number];

interface UseCartesianChromeOptions {
  dataLength: number;
  normalized: readonly ChartDataPoint[];
  computedSeries: readonly ChartSeries[] | undefined;
  color: ShinColorProp;
  defaultSeriesLabel: string;
  indicator: "line" | "rect";
  legend: boolean | ChartLegendProps | undefined;
  onToggleSeries: (key: string) => void;
  setHoveredSeries: (key: string | null) => void;
  accessibleData: boolean;
  showDataTable: boolean;
  tableCaption: string;
  syncId: string | undefined;
  interactive: boolean;
  interaction: ReturnType<typeof useChartInteraction>;
  width: number;
  height: number;
  pad: Required<ChartPadding>;
  scaleForBrush: (index: number) => number;
  orientation?: "x" | "y";
  xDomain: readonly [number, number] | undefined;
  onBrushChange: ((domain: ChartBrushDomain | null) => void) | undefined;
  brushLabels?: ChartBrushLabels | undefined;
  sampledSourceIndices?: readonly number[] | undefined;
  /** Value formatter applied to numeric cells in the accessible data table. */
  formatValue?: ((value: number) => string | number) | undefined;
}

/**
 * Shared cartesian chart chrome: sync group subscription/publishing, brush setup,
 * legend configuration, accessible data table, live region, and SVG event wiring.
 */
export function useCartesianChrome({
  dataLength,
  normalized,
  computedSeries,
  color,
  defaultSeriesLabel,
  indicator,
  legend,
  onToggleSeries,
  setHoveredSeries,
  accessibleData,
  showDataTable,
  tableCaption,
  syncId,
  interactive,
  interaction,
  width,
  height,
  pad,
  scaleForBrush,
  orientation = "x",
  xDomain,
  onBrushChange,
  brushLabels,
  sampledSourceIndices,
  formatValue,
}: UseCartesianChromeOptions) {
  const syncOwnerId = useId();
  const brushHelpId = useId();
  const externalIndex = useSyncChartIndex(syncId, syncOwnerId, normalized.length);
  const activeHoverIndex = interaction.hoverIndex ?? externalIndex;
  const domainStart = xDomain ? clamp(Math.floor(xDomain[0]), 0, Math.max(0, dataLength - 1)) : 0;

  useChartSyncPublisher({
    syncId,
    ownerId: syncOwnerId,
    hoverIndex: interaction.hoverIndex,
    pointCount: normalized.length,
  });

  const resolvedBrushChange =
    sampledSourceIndices && onBrushChange
      ? (domain: ChartBrushDomain | null) => {
          if (domain === null) {
            onBrushChange(null);
            return;
          }
          const from = sampledSourceIndices[domain[0]] ?? 0;
          const to = sampledSourceIndices[domain[1]] ?? from;
          onBrushChange([domainStart + from, domainStart + to]);
        }
      : onBrushChange;

  const brush = useChartBrush({
    enabled: Boolean(onBrushChange),
    count: normalized.length,
    scaleX: scaleForBrush,
    pad,
    width,
    height,
    orientation,
    indexOffset: sampledSourceIndices ? 0 : domainStart,
    onBrushChange: resolvedBrushChange,
  });

  const legendConfig = typeof legend === "object" ? legend : undefined;
  const isLegendVisible = Boolean(legend);
  const legendPosition = legendConfig?.position ?? "top";

  const legendItems = useMemo(
    () =>
      computedSeries && computedSeries.length > 0
        ? computedSeries.map((s, idx) => ({
            key: s.key,
            label: s.label,
            color: s.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!,
            active: s.active !== false,
            pattern: s.pattern,
            dash: resolveSeriesDash(s.dash, s.pattern),
          }))
        : [{ key: "value", label: defaultSeriesLabel, color, active: true }],
    [computedSeries, defaultSeriesLabel, color],
  );

  const legendElement = isLegendVisible ? (
    <ChartLegend
      items={legendItems}
      indicator={indicator}
      position={legendPosition}
      align={legendConfig?.align ?? "end"}
      onToggle={computedSeries && computedSeries.length > 0 ? onToggleSeries : undefined}
      onHoverSeries={computedSeries && computedSeries.length > 1 ? setHoveredSeries : undefined}
      {...legendConfig}
    />
  ) : undefined;

  const tableSeries = useMemo(
    () =>
      legendItems.map((item) => ({
        key: item.key,
        label: item.label,
      })),
    [legendItems],
  );
  const dataTable = useMemo(
    () =>
      accessibleData
        ? buildChartDataTable(normalized, tableSeries, "Category", undefined, formatValue)
        : null,
    [accessibleData, normalized, tableSeries, formatValue],
  );

  const isHorizontal = orientation === "y";
  const svgInteractionProps = {
    "data-brush": onBrushChange ? ("true" as const) : undefined,
    tabIndex: onBrushChange || interactive ? 0 : undefined,
    "aria-describedby": onBrushChange ? brushHelpId : undefined,
    "aria-keyshortcuts": onBrushChange
      ? isHorizontal
        ? "ArrowUp ArrowDown Home End Enter Space Escape"
        : "ArrowLeft ArrowRight Home End Enter Space Escape"
      : interactive
        ? isHorizontal
          ? "ArrowUp ArrowDown Home End Escape"
          : "ArrowLeft ArrowRight Home End Escape"
        : undefined,
    onMouseEnter: interaction.handleMouseEnter,
    onMouseMove: interaction.handleMouseMove,
    onMouseLeave: interaction.handleMouseLeave,
    onBlur: () => {
      interaction.handleMouseLeave();
    },
    onDoubleClick: onBrushChange ? brush.handleDoubleClick : undefined,
    onPointerDown: onBrushChange ? brush.handlePointerDown : interaction.handlePointerDown,
    onPointerMove: onBrushChange ? brush.handlePointerMove : interaction.handlePointerMove,
    onPointerUp: onBrushChange ? brush.handlePointerUp : interaction.handlePointerUp,
    onPointerCancel: onBrushChange ? brush.handlePointerCancel : interaction.handlePointerCancel,
    onPointerLeave: onBrushChange ? undefined : interaction.handlePointerLeave,
    onKeyDown: (event: React.KeyboardEvent<SVGSVGElement>) => {
      if (onBrushChange) {
        brush.handleKeyDown(event);
        if (event.defaultPrevented) return;
      }
      interaction.handleKeyDown(event);
    },
  };

  const brushDescription = onBrushChange ? (
    <desc id={brushHelpId}>
      {brushLabels?.instructions ??
        (isHorizontal
          ? "Drag vertically to zoom into an index range. Keyboard: Up and Down Arrow keys move the cursor, Shift plus Arrow keys extend the selection, Home and End jump to the edges, Enter or Space applies the selection, and Escape clears it."
          : "Drag to zoom into an index range. Keyboard: Left and Right Arrow keys move the cursor, Shift plus Arrow keys extend the selection, Home and End jump to the edges, Enter or Space applies the selection, and Escape clears it.")}
    </desc>
  ) : null;

  const announcedDomain =
    brush.lastDomain && sampledSourceIndices
      ? ([
          domainStart + (sampledSourceIndices[brush.lastDomain[0]] ?? 0),
          domainStart +
            (sampledSourceIndices[brush.lastDomain[1]] ??
              sampledSourceIndices[brush.lastDomain[0]] ??
              0),
        ] as const)
      : brush.lastDomain;

  const liveRegion = onBrushChange ? (
    <span className="shin-sr-text" aria-live="polite">
      {announcedDomain
        ? (brushLabels?.visibleRange?.(announcedDomain[0], announcedDomain[1]) ??
          `Visible range ${announcedDomain[0]} to ${announcedDomain[1]}`)
        : ""}
    </span>
  ) : undefined;

  const footer = dataTable ? (
    <ChartDataTable
      columns={dataTable.columns}
      rows={dataTable.rows}
      totalRows={dataTable.totalRows}
      caption={tableCaption}
      visible={showDataTable}
    />
  ) : undefined;

  return {
    activeHoverIndex,
    domainStart,
    brush,
    legendElement,
    legendPosition,
    svgInteractionProps,
    brushDescription,
    liveRegion,
    footer,
  };
}

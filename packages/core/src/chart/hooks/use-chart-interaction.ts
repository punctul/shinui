"use client";

import { findClosestIndexBinary } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import { useMemo, useState } from "react";
import { resolveSeriesDash } from "../parts/ChartPattern";
import type { ChartDataPoint, ChartSeries, ChartTooltipData, ChartTooltipItem } from "../types";
import { DEFAULT_SERIES_COLORS } from "../types";
import { toFiniteNumber } from "../utils/chart-utils";
import { useChartPointerInteraction } from "./use-chart-pointer-interaction";

export interface UseChartInteractionOptions {
  normalized: ChartDataPoint[];
  scaleX: (i: number) => number;
  scaleY: (val: number) => number;
  color: ShinColorProp;
  interactive: boolean;
  series?: readonly ChartSeries[] | undefined;
  tooltipLabel?: string | undefined;
  pointLabelPrefix?: string | undefined;
  /** Interactive category axis ("x" for vertical charts, "y" for horizontal bars). */
  orientation?: "x" | "y" | undefined;
  /** Custom point projection, e.g. horizontal bar charts (value -> x). */
  getPoint?: ((index: number, value: number) => [number, number]) | undefined;
  /** Custom numeric value formatter for tooltip items. */
  formatValue?: ((val: number) => string | number) | undefined;
  /** Append a Total row and anchor above stacked bars when multiple series are active. */
  showTotal?: boolean | undefined;
  /** Swatch indicator style used for tooltip items (default: "line"). */
  indicator?: "line" | "rect" | undefined;
}

function buildTooltipData(
  index: number,
  {
    normalized,
    scaleX,
    scaleY,
    color,
    series,
    tooltipLabel,
    pointLabelPrefix,
    getPoint,
    formatValue,
    showTotal,
    indicator,
  }: {
    normalized: ChartDataPoint[];
    scaleX: (i: number) => number;
    scaleY: (val: number) => number;
    color: ShinColorProp;
    series?: readonly ChartSeries[] | undefined;
    tooltipLabel: string;
    pointLabelPrefix: string;
    getPoint?: ((index: number, value: number) => [number, number]) | undefined;
    formatValue?: ((val: number) => string | number) | undefined;
    showTotal: boolean;
    indicator: "line" | "rect";
  },
): ChartTooltipData | null {
  const d = normalized[index];
  if (!d) return null;

  let items: ChartTooltipItem[];
  let anchorValue: number;

  const hasSeries = Boolean(series && series.length > 0);
  const activeSeries = hasSeries
    ? series!
        .map((entry, originalIndex) => ({ entry, originalIndex }))
        .filter(({ entry }) => entry.active !== false)
    : [];

  if (hasSeries && activeSeries.length === 0) {
    return null;
  }

  if (hasSeries && activeSeries.length > 0) {
    items = activeSeries.map(({ entry, originalIndex }) => {
      const numVal = toFiniteNumber(d[entry.key]);
      const displayVal = formatValue ? formatValue(numVal) : numVal;
      const sColor =
        entry.color ?? DEFAULT_SERIES_COLORS[originalIndex % DEFAULT_SERIES_COLORS.length]!;
      return {
        label: entry.label,
        value: displayVal,
        color: sColor,
        pattern: entry.pattern,
        dash: indicator === "line" ? resolveSeriesDash(entry.dash, entry.pattern) : undefined,
      };
    });

    if (showTotal && activeSeries.length > 1) {
      let total = 0;
      let posSum = 0;
      let negSum = 0;
      for (const { entry } of activeSeries) {
        const val = toFiniteNumber(d[entry.key]);
        total += val;
        if (val >= 0) posSum += val;
        else negSum += val;
      }
      items.push({
        label: "Total",
        value: formatValue ? formatValue(total) : total,
      });
      anchorValue = posSum > 0 ? posSum : negSum;
    } else {
      anchorValue = toFiniteNumber(d[activeSeries[0]!.entry.key]);
    }
  } else {
    anchorValue = d.value;
    items = [
      {
        label: tooltipLabel,
        value: formatValue ? formatValue(d.value) : d.value,
        color,
      },
    ];
  }

  const [px, py] = getPoint ? getPoint(index, anchorValue) : [scaleX(index), scaleY(anchorValue)];

  return {
    x: px,
    y: py,
    title: String(d.label ?? `${pointLabelPrefix} ${index + 1}`),
    items,
  };
}

export function useChartInteraction({
  normalized,
  scaleX,
  scaleY,
  color,
  interactive,
  series,
  tooltipLabel = "Value",
  pointLabelPrefix = "Point",
  orientation = "x",
  getPoint,
  formatValue,
  showTotal = false,
  indicator = "line",
}: UseChartInteractionOptions) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Tooltip is derived in render so unstable caller inputs (inline series/data)
  // cannot retrigger a setState effect loop on every hover update.
  const tooltip = useMemo(() => {
    if (hoverIndex === null) return null;
    return buildTooltipData(hoverIndex, {
      normalized,
      scaleX,
      scaleY,
      color,
      series,
      tooltipLabel,
      pointLabelPrefix,
      getPoint,
      formatValue,
      showTotal,
      indicator,
    });
  }, [
    hoverIndex,
    normalized,
    scaleX,
    scaleY,
    color,
    series,
    tooltipLabel,
    pointLabelPrefix,
    getPoint,
    formatValue,
    showTotal,
    indicator,
  ]);

  const activeHoverIndex = tooltip ? hoverIndex : null;

  const pointer = useChartPointerInteraction({
    interactive,
    count: normalized.length,
    orientation,
    isActive: activeHoverIndex !== null,
    resolveIndex: (x, y) =>
      orientation === "y"
        ? findClosestIndexBinary(y, scaleY, normalized.length)
        : findClosestIndexBinary(x, scaleX, normalized.length),
    onHoverIndexChange: setHoverIndex,
  });

  return {
    tooltip,
    hoverIndex: activeHoverIndex,
    handleMouseEnter: pointer.handleMouseEnter,
    handleMouseMove: pointer.handleMouseMove,
    handleMouseLeave: pointer.handleMouseLeave,
    handlePointerDown: pointer.handlePointerDown,
    handlePointerMove: pointer.handlePointerMove,
    handlePointerUp: pointer.handlePointerUp,
    handlePointerCancel: pointer.handlePointerCancel,
    handlePointerLeave: pointer.handlePointerLeave,
    handleKeyDown: pointer.handleKeyDown,
  };
}

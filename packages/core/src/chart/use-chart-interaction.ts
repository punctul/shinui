"use client";

import { findClosestIndexBinary } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import { useCallback, useEffect, useRef, useState } from "react";
import { toFiniteNumber } from "./chart-utils";
import type { ChartDataPoint, ChartSeries, ChartTooltipData, ChartTooltipItem } from "./types";
import { DEFAULT_SERIES_COLORS } from "./types";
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
      const raw = d[entry.key] !== undefined ? d[entry.key] : d.value;
      const numVal = toFiniteNumber(raw);
      const displayVal = formatValue ? formatValue(numVal) : numVal;
      const sColor =
        entry.color ?? DEFAULT_SERIES_COLORS[originalIndex % DEFAULT_SERIES_COLORS.length]!;
      return {
        label: entry.label,
        value: displayVal,
        color: sColor,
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
      anchorValue = toFiniteNumber(
        d[activeSeries[0]!.entry.key],
        typeof d.value === "number" ? d.value : 0,
      );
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
}: UseChartInteractionOptions) {
  const [tooltip, setTooltip] = useState<ChartTooltipData | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const latestOptionsRef = useRef({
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
  });
  latestOptionsRef.current = {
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
  };

  const handleHoverIndexChange = useCallback((index: number | null) => {
    if (index === null) {
      setHoverIndex(null);
      setTooltip(null);
      return;
    }
    const nextTooltip = buildTooltipData(index, latestOptionsRef.current);
    if (!nextTooltip) {
      setHoverIndex(null);
      setTooltip(null);
      return;
    }
    setHoverIndex(index);
    setTooltip(nextTooltip);
  }, []);

  const pointer = useChartPointerInteraction({
    interactive,
    count: normalized.length,
    orientation,
    isActive: hoverIndex !== null,
    resolveIndex: (x, y) =>
      orientation === "y"
        ? findClosestIndexBinary(y, scaleY, normalized.length)
        : findClosestIndexBinary(x, scaleX, normalized.length),
    onHoverIndexChange: handleHoverIndexChange,
  });

  const { hoverIndexRef, clearHover } = pointer;

  // Recompute or clear active tooltip when data or active series changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: normalized/series only trigger the recompute; the values are read from latestOptionsRef
  useEffect(() => {
    const currentIndex = hoverIndexRef.current;
    if (currentIndex === null) return;
    const nextTooltip = buildTooltipData(currentIndex, latestOptionsRef.current);
    if (!nextTooltip) {
      clearHover();
      return;
    }
    setTooltip(nextTooltip);
  }, [normalized, series, hoverIndexRef, clearHover]);

  return {
    tooltip,
    hoverIndex,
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

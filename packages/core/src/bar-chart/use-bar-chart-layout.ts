"use client";

import { clamp, getLinearScale } from "@punctul/shared/math";
import { useMemo } from "react";
import type { ChartReferenceArea } from "../chart/parts/ChartReferenceAreas";
import type { ChartDataPoint, ChartPadding, ChartSeries } from "../chart/types";
import { DEFAULT_SERIES_COLORS } from "../chart/types";
import {
  formatDefaultTick,
  getSampledIndices,
  normalizeData,
  toFiniteNumber,
} from "../chart/utils/chart-utils";

/** Fractional position of a source row among the sampled rows, clamped to the sampled range. */
function sourceToSampledIndex(sourceIndices: readonly number[], sourceIndex: number): number {
  const lastIdx = sourceIndices.length - 1;
  if (sourceIndex <= sourceIndices[0]!) return 0;
  if (sourceIndex >= sourceIndices[lastIdx]!) return lastIdx;
  let lo = 0;
  let hi = lastIdx;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (sourceIndices[mid]! <= sourceIndex) lo = mid;
    else hi = mid;
  }
  const lowVal = sourceIndices[lo]!;
  const highVal = sourceIndices[hi]!;
  return highVal === lowVal ? lo : lo + (sourceIndex - lowVal) / (highVal - lowVal);
}

/**
 * Reference areas are authored against source rows. When the category axis is
 * sampled, remap index-axis bands to sampled slots and drop the ones outside
 * the visible window.
 */
export function mapReferenceAreasToSampled(
  areas: readonly ChartReferenceArea[],
  sourceIndices: readonly number[],
  indexAxis: "x" | "y",
  domainStart: number,
): readonly ChartReferenceArea[] {
  if (areas.length === 0 || sourceIndices.length === 0) return areas;
  return areas.flatMap((area) => {
    if (area.axis !== indexAxis || !Number.isFinite(area.from) || !Number.isFinite(area.to)) {
      return [area];
    }
    const from = Math.min(area.from, area.to);
    const to = Math.max(area.from, area.to);
    if (
      to - domainStart < sourceIndices[0]! ||
      from - domainStart > sourceIndices[sourceIndices.length - 1]!
    ) {
      return [];
    }
    return [
      {
        ...area,
        from: sourceToSampledIndex(sourceIndices, from - domainStart),
        to: sourceToSampledIndex(sourceIndices, to - domainStart),
        label: area.label ?? `${from}–${to}`,
      },
    ];
  });
}

interface UseBarChartLayoutOptions {
  visibleData: readonly (number | ChartDataPoint | Record<string, unknown>)[];
  xKey: string | undefined;
  customPadding: ChartPadding | undefined;
  showLabels: boolean;
  width: number;
  height: number;
  computedSeries: Array<ChartSeries & { active: boolean }> | undefined;
  barMode: "grouped" | "stacked";
  xTicksCount: number;
  maxPoints: number;
  formatTickX: ((val: string | number, index: number) => string | number) | undefined;
  formatTickY: ((val: number) => string | number) | undefined;
  isHorizontal: boolean;
}

/**
 * Bar layout engine: sampling, stacking, scales, tick/grid geometry, and bar
 * slot math for every orientation and mode.
 */
export function useBarChartLayout({
  visibleData,
  xKey,
  customPadding,
  showLabels,
  width,
  height,
  computedSeries,
  barMode,
  xTicksCount,
  maxPoints,
  formatTickX,
  formatTickY,
  isHorizontal,
}: UseBarChartLayoutOptions) {
  return useMemo(() => {
    // A dense category axis must not create one SVG node per source row:
    // sample the visible window evenly (endpoints included) before layout.
    const sourceIndices = getSampledIndices(visibleData.length, Math.max(2, maxPoints));
    const chartData =
      sourceIndices.length === visibleData.length
        ? visibleData
        : sourceIndices.map((index) => visibleData[index]!);
    const normalized = normalizeData(chartData, xKey);

    const pad: Required<ChartPadding> = {
      top: customPadding?.top ?? 16,
      right: customPadding?.right ?? 16,
      bottom: customPadding?.bottom ?? (showLabels && !isHorizontal ? 32 : 16),
      left: customPadding?.left ?? (isHorizontal && showLabels ? 96 : 36),
    };
    pad.left = clamp(pad.left, 0, Math.max(0, width - 1));
    pad.right = clamp(pad.right, 0, Math.max(0, width - 1 - pad.left));
    pad.top = clamp(pad.top, 0, Math.max(0, height - 1));
    pad.bottom = clamp(pad.bottom, 0, Math.max(0, height - 1 - pad.top));

    const chartWidth = Math.max(0, width - pad.left - pad.right);
    const chartHeight = Math.max(0, height - pad.top - pad.bottom);

    const hasSeries = Boolean(computedSeries && computedSeries.length > 0);
    // Resolve fallback colors against original series index BEFORE filtering so
    // toggling off series 0 never recolors series 1.
    const activeSeries = hasSeries
      ? computedSeries!
          .map((s, originalIndex) => ({
            ...s,
            color: s.color ?? DEFAULT_SERIES_COLORS[originalIndex % DEFAULT_SERIES_COLORS.length]!,
          }))
          .filter((s) => s.active !== false)
      : [];

    let maxVal = 0;
    let minVal = 0;
    // Cumulative stack bases per point, computed once in O(N·S) so the render
    // pass never re-sums earlier series for every bar (was O(N·S²)).
    const stackBases: number[][] = [];
    if (hasSeries && activeSeries.length > 0) {
      if (barMode === "stacked") {
        for (let i = 0; i < normalized.length; i++) {
          let posSum = 0;
          let negSum = 0;
          const bases = new Array<number>(activeSeries.length);
          for (let s = 0; s < activeSeries.length; s++) {
            const val = toFiniteNumber(normalized[i]![activeSeries[s]!.key]);
            bases[s] = val >= 0 ? posSum : negSum;
            if (val >= 0) posSum += val;
            else negSum += val;
          }
          stackBases.push(bases);
          if (posSum > maxVal) maxVal = posSum;
          if (negSum < minVal) minVal = negSum;
        }
      } else {
        for (let i = 0; i < normalized.length; i++) {
          for (const s of activeSeries) {
            const val = toFiniteNumber(normalized[i]![s.key]);
            if (val > maxVal) maxVal = val;
            if (val < minVal) minVal = val;
          }
        }
      }
    } else {
      for (let i = 0; i < normalized.length; i++) {
        const val = normalized[i]?.value ?? 0;
        if (val > maxVal) maxVal = val;
        if (val < minVal) minVal = val;
      }
    }

    if (maxVal === 0 && minVal === 0) maxVal = 1;

    // Zero baseline: bars grow up from 0 for positive values and down for
    // negative values instead of clipping against the value axis.
    const valueScale = isHorizontal
      ? getLinearScale([minVal, maxVal], [pad.left, width - pad.right])
      : getLinearScale([minVal, maxVal], [height - pad.bottom, pad.top]);
    const zero = valueScale(0);

    const barCount = normalized.length;
    const chartSpan = isHorizontal ? chartHeight : chartWidth;
    const rawGap = barCount > 1 ? Math.min(12, chartSpan / (barCount * 4)) : 0;
    const gap =
      barCount > 1 ? (chartSpan >= barCount * 8 ? Math.max(4, rawGap) : Math.max(0, rawGap)) : 0;
    const totalGaps = Math.max(0, barCount - 1) * gap;
    const slotSize = barCount > 0 ? Math.max(0, (chartSpan - totalGaps) / barCount) : 0;

    const numBarsInGroup =
      hasSeries && activeSeries.length > 0 && barMode === "grouped" ? activeSeries.length : 1;
    const subGap = numBarsInGroup > 1 ? Math.min(3, slotSize * 0.08) : 0;
    const rawBarThickness =
      barMode === "stacked" || !hasSeries
        ? slotSize * 0.75
        : (slotSize - (numBarsInGroup - 1) * subGap) / numBarsInGroup;
    const minThickness = slotSize >= 4 ? 2 : 0;
    const barThickness =
      numBarsInGroup > 0
        ? Math.min(slotSize / numBarsInGroup, Math.max(minThickness, rawBarThickness))
        : 0;
    const groupOffset =
      (slotSize - (numBarsInGroup * barThickness + (numBarsInGroup - 1) * subGap)) / 2;

    const categoryStart = (i: number) => (isHorizontal ? pad.top : pad.left) + i * (slotSize + gap);
    const categoryCenter = (i: number) => categoryStart(i) + slotSize / 2;
    const scaleX = (value: number) => (isHorizontal ? valueScale(value) : categoryCenter(value));
    const scaleY = (value: number) => (isHorizontal ? categoryCenter(value) : valueScale(value));

    const gridTicks =
      minVal < 0
        ? maxVal === 0
          ? [minVal, minVal * 0.5, 0]
          : [minVal, 0, maxVal]
        : [0, maxVal * 0.5, maxVal];

    // Boundary lines separating bar categories (vertical layout) or value
    // gridlines (horizontal layout).
    const gridLinesX = isHorizontal
      ? gridTicks.map((tick) => valueScale(tick))
      : Array.from({ length: Math.max(0, barCount - 1) }, (_, i) => {
          return pad.left + (i + 1) * (slotSize + gap) - gap / 2;
        });

    // Sampled category labels centered under slots (vertical) or to the left of
    // each band (horizontal).
    const sampledBarIndices = getSampledIndices(barCount, xTicksCount);
    const categoryLabels = sampledBarIndices.map((i) => ({
      index: i,
      text: formatTickX ? formatTickX(normalized[i]!.label!, i) : normalized[i]!.label!,
    }));
    const gridLabelsX = isHorizontal
      ? gridTicks.map((tick) => ({
          x: valueScale(tick),
          text: formatTickY ? formatTickY(tick) : formatDefaultTick(tick),
        }))
      : categoryLabels.map(({ index, text }) => ({
          x: pad.left + index * (slotSize + gap) + slotSize / 2,
          text,
        }));

    return {
      normalized,
      sourceIndices,
      stackBases,
      pad,
      hasSeries,
      activeSeries,
      maxVal,
      minVal,
      zero,
      scaleY,
      scaleX,
      valueScale,
      categoryStart,
      categoryCenter,
      slotSize,
      subGap,
      barThickness,
      groupOffset,
      gridTicks,
      gridLinesX,
      gridLabelsX,
      categoryLabels,
      chartWidth,
      chartHeight,
    };
  }, [
    visibleData,
    xKey,
    customPadding,
    showLabels,
    width,
    height,
    computedSeries,
    barMode,
    xTicksCount,
    maxPoints,
    formatTickX,
    formatTickY,
    isHorizontal,
  ]);
}

"use client";

import {
  clamp,
  downsampleLTTB,
  getLinearPath,
  getLinearScale,
  getMonotoneSplinePath,
} from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import { useMemo } from "react";
import type { ChartDataPoint, ChartPadding, ChartPattern, ChartSeries } from "../types";
import { DEFAULT_SERIES_COLORS } from "../types";
import { normalizeData, toFiniteNumber } from "../utils/chart-utils";

export interface SeriesPathResult {
  key: string;
  label: string;
  color: ShinColorProp;
  active: boolean;
  pattern?: ChartPattern | undefined;
  dash?: string | undefined;
  points: [number, number][];
  linePath: string;
}

export interface ChartLayoutResult {
  normalized: ChartDataPoint[];
  pad: Required<ChartPadding>;
  chartWidth: number;
  chartHeight: number;
  scaleX: (i: number) => number;
  scaleY: (val: number) => number;
  points: [number, number][];
  linePath: string;
  seriesPaths: SeriesPathResult[];
  minVal: number;
  maxVal: number;
  gridTicks: number[];
  ticksX: (string | number)[];
}

/**
 * Pure chart layout computation: normalizes data, computes scales and builds
 * every series path. Kept free of React so it can be unit tested directly and
 * reused by server-rendered chart shells.
 */
function computeChartLayout(
  data: readonly (number | ChartDataPoint | Record<string, unknown>)[],
  width: number,
  height: number,
  customPadding: ChartPadding | undefined,
  maxPoints: number,
  curve: "monotone" | "linear",
  series?: readonly ChartSeries[],
  defaultColor: ShinColorProp = "primary",
  xKey?: string,
): ChartLayoutResult {
  const normalized = normalizeData(data, xKey);
  const pad: Required<ChartPadding> = {
    top: customPadding?.top ?? 20,
    right: customPadding?.right ?? 20,
    bottom: customPadding?.bottom ?? 32,
    left: customPadding?.left ?? 40,
  };

  // Clamp padding so an oversized value cannot collapse the plot to zero/negative.
  pad.left = clamp(pad.left, 0, Math.max(0, width - 1));
  pad.right = clamp(pad.right, 0, Math.max(0, width - 1 - pad.left));
  pad.top = clamp(pad.top, 0, Math.max(0, height - 1));
  pad.bottom = clamp(pad.bottom, 0, Math.max(0, height - 1 - pad.top));

  const chartWidth = Math.max(0, width - pad.left - pad.right);
  const chartHeight = Math.max(0, height - pad.top - pad.bottom);

  let minVal = Infinity;
  let maxVal = -Infinity;

  const hasSeries = Boolean(series && series.length > 0);
  const activeSeries = hasSeries ? series!.filter((s) => s.active !== false) : [];
  const targetSeries = activeSeries.length > 0 ? activeSeries : (series ?? []);

  if (hasSeries && targetSeries.length > 0) {
    for (let i = 0; i < normalized.length; i++) {
      const row = normalized[i]!;
      for (const s of targetSeries) {
        const val = toFiniteNumber(row[s.key]);
        if (val < minVal) minVal = val;
        if (val > maxVal) maxVal = val;
      }
    }
  } else {
    for (let i = 0; i < normalized.length; i++) {
      const val = normalized[i]!.value;
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
  }

  if (!Number.isFinite(minVal)) minVal = 0;
  if (!Number.isFinite(maxVal)) maxVal = 1;
  if (maxVal <= minVal) maxVal = minVal + 1;

  const scaleX = getLinearScale(
    [0, Math.max(normalized.length - 1, 0)],
    [pad.left, width - pad.right],
  );
  const scaleY = getLinearScale([minVal, maxVal], [height - pad.bottom, pad.top]);

  const seriesPaths: SeriesPathResult[] = [];

  if (hasSeries && series!.length > 0) {
    series!.forEach((s, idx) => {
      // Hidden series do not need a path at all; the next toggle recomputes it.
      if (s.active === false) return;
      const sColor = s.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!;

      const rawPoints: [number, number][] = normalized.map((d, i) => [
        scaleX(i),
        scaleY(toFiniteNumber(d[s.key])),
      ]);

      const sPoints =
        rawPoints.length > maxPoints ? downsampleLTTB(rawPoints, maxPoints) : rawPoints;
      const sLinePath =
        curve === "monotone" ? getMonotoneSplinePath(sPoints) : getLinearPath(sPoints);

      seriesPaths.push({
        key: s.key,
        label: s.label,
        color: sColor,
        active: true,
        pattern: s.pattern,
        dash: s.dash,
        points: sPoints,
        linePath: sLinePath,
      });
    });
  }

  if (!hasSeries) {
    const defaultPoints: [number, number][] = normalized.map((d, i) => [
      scaleX(i),
      scaleY(d.value),
    ]);
    const points =
      defaultPoints.length > maxPoints ? downsampleLTTB(defaultPoints, maxPoints) : defaultPoints;
    const linePath = curve === "monotone" ? getMonotoneSplinePath(points) : getLinearPath(points);

    seriesPaths.push({
      key: "value",
      label: "Value",
      color: defaultColor,
      active: true,
      points,
      linePath,
    });
  }

  const gridTicks = [minVal, (minVal + maxVal) / 2, maxVal];
  const ticksX = normalized.map((d, i) => d.label ?? i + 1);

  return {
    normalized,
    pad,
    chartWidth,
    chartHeight,
    scaleX,
    scaleY,
    points: seriesPaths[0]?.points ?? [],
    linePath: seriesPaths[0]?.linePath ?? "",
    seriesPaths,
    minVal,
    maxVal,
    gridTicks,
    ticksX,
  };
}

/**
 * Memoized chart layout for client chart components. Only recomputes when the
 * data, geometry, series or styling inputs actually change — hover/brush state
 * lives in sibling hooks and no longer forces a full O(n·series) recompute.
 */
export function useChartLayout(
  data: readonly (number | ChartDataPoint | Record<string, unknown>)[],
  width: number,
  height: number,
  customPadding: ChartPadding | undefined,
  maxPoints: number,
  curve: "monotone" | "linear",
  series?: readonly ChartSeries[],
  defaultColor: ShinColorProp = "primary",
  xKey?: string,
): ChartLayoutResult {
  return useMemo(
    () =>
      computeChartLayout(
        data,
        width,
        height,
        customPadding,
        maxPoints,
        curve,
        series,
        defaultColor,
        xKey,
      ),
    [data, width, height, customPadding, maxPoints, curve, series, defaultColor, xKey],
  );
}

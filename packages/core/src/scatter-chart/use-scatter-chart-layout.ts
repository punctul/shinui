"use client";

import { clamp, getLinearScale } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import { useMemo } from "react";
import { clampChartPadding, getSampledIndices, toFiniteNumber } from "../chart/chart-utils";
import { type ChartPadding, DEFAULT_SERIES_COLORS } from "../chart/types";

export interface ScatterPoint {
  x: number;
  y: number;
  z?: number;
  label?: string;
  /** Series key used to resolve the point color and legend entry. */
  series?: string;
  /** Per-point color; takes precedence over the series/default color. */
  color?: ShinColorProp;
}

export interface ScatterSeries {
  key: string;
  label: string;
  color?: ShinColorProp;
}

export type ScatterBubbleScale = "area" | "radius";

export function resolveBubbleRadius(
  z: number | undefined,
  maxZ: number,
  pointRadius: number,
  maxBubbleRadius: number,
  scale: ScatterBubbleScale,
): number {
  if (z === undefined) return pointRadius;
  const ratio = maxZ > 0 ? clamp(z / maxZ, 0, 1) : 0;
  const size = scale === "area" ? Math.sqrt(ratio) : ratio;
  return Math.max(pointRadius, size * maxBubbleRadius);
}

interface UseScatterChartLayoutOptions {
  data: readonly ScatterPoint[];
  series?: readonly ScatterSeries[] | undefined;
  width: number;
  height: number;
  customPadding?: ChartPadding | undefined;
  maxPoints: number;
  pointRadius: number;
  maxBubbleRadius: number;
  bubbleScale: ScatterBubbleScale;
  accessibleData: boolean;
}

const MAX_TABLE_ROWS = 200;

export function useScatterChartLayout({
  data,
  series,
  width,
  height,
  customPadding,
  maxPoints,
  pointRadius,
  maxBubbleRadius,
  bubbleScale,
  accessibleData,
}: UseScatterChartLayoutOptions) {
  const { pad, scaleX, scaleY, gridTicksX, gridTicksY, minZ, maxZ, hasZ } = useMemo(() => {
    const pad = clampChartPadding(
      {
        top: customPadding?.top ?? 20,
        right: customPadding?.right ?? 24,
        bottom: customPadding?.bottom ?? 32,
        left: customPadding?.left ?? 40,
      },
      width,
      height,
    );

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    let hasZ = false;

    for (const d of data) {
      const x = toFiniteNumber(d.x);
      const y = toFiniteNumber(d.y);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (d.z !== undefined) {
        hasZ = true;
        const z = toFiniteNumber(d.z);
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }

    if (!Number.isFinite(minX)) minX = 0;
    if (!Number.isFinite(maxX)) maxX = 1;
    if (!Number.isFinite(minY)) minY = 0;
    if (!Number.isFinite(maxY)) maxY = 1;
    if (!Number.isFinite(minZ)) minZ = 0;
    if (!Number.isFinite(maxZ)) maxZ = 1;

    if (maxX <= minX) maxX = minX + 1;
    if (maxY <= minY) maxY = minY + 1;

    const scaleX = getLinearScale([minX, maxX], [pad.left, width - pad.right]);
    const scaleY = getLinearScale([minY, maxY], [height - pad.bottom, pad.top]);

    const gridTicksY = [minY, (minY + maxY) / 2, maxY];
    const gridTicksX = [minX, (minX + maxX) / 2, maxX];

    return { pad, scaleX, scaleY, gridTicksX, gridTicksY, minZ, maxZ, hasZ };
  }, [data, customPadding, width, height]);

  const resolvedSeries = useMemo(
    () =>
      series?.map((entry, index) => ({
        ...entry,
        color: entry.color ?? DEFAULT_SERIES_COLORS[index % DEFAULT_SERIES_COLORS.length]!,
      })) ?? [],
    [series],
  );
  const seriesColorMap = useMemo(
    () => new Map(resolvedSeries.map((entry) => [entry.key, entry.color])),
    [resolvedSeries],
  );

  const plotLimit = Math.max(1, Math.floor(maxPoints));
  const plotData = useMemo(() => {
    if (data.length <= plotLimit) return data;
    return getSampledIndices(data.length, plotLimit).map((index) => data[index]!);
  }, [data, plotLimit]);

  // Pre-project every rendered point once so pointer moves only do plain
  // arithmetic instead of calling scale closures for each datum.
  const projected = useMemo(
    () =>
      plotData.map((d) => ({
        px: scaleX(toFiniteNumber(d.x)),
        py: scaleY(toFiniteNumber(d.y)),
      })),
    [plotData, scaleX, scaleY],
  );

  const radii = useMemo(
    () =>
      plotData.map((d) =>
        resolveBubbleRadius(
          d.z === undefined ? undefined : toFiniteNumber(d.z),
          maxZ,
          pointRadius,
          maxBubbleRadius,
          bubbleScale,
        ),
      ),
    [plotData, maxZ, pointRadius, maxBubbleRadius, bubbleScale],
  );

  const tableRows = useMemo(() => {
    if (!accessibleData || data.length === 0) return [];
    const indices =
      data.length > MAX_TABLE_ROWS
        ? getSampledIndices(data.length, MAX_TABLE_ROWS)
        : data.map((_, idx) => idx);
    return indices.map((index) => {
      const d = data[index]!;
      return hasZ
        ? [toFiniteNumber(d.x), toFiniteNumber(d.y), toFiniteNumber(d.z)]
        : [toFiniteNumber(d.x), toFiniteNumber(d.y)];
    });
  }, [accessibleData, data, hasZ]);

  return {
    pad,
    scaleX,
    scaleY,
    gridTicksX,
    gridTicksY,
    minZ,
    maxZ,
    hasZ,
    resolvedSeries,
    seriesColorMap,
    plotData,
    projected,
    radii,
    tableRows,
  };
}

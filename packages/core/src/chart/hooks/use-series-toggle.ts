"use client";

import { clamp } from "@punctul/shared/math";
import { useMemo, useState } from "react";
import type { ChartDataPoint, ChartSeries } from "../types";

export type ChartInputData = readonly (number | ChartDataPoint | Record<string, unknown>)[];

export interface UseSeriesToggleOptions {
  series: readonly ChartSeries[] | undefined;
  data: ChartInputData;
  xDomain?: readonly [number, number] | undefined;
}

export interface UseSeriesToggleResult {
  computedSeries: Array<ChartSeries & { active: boolean }> | undefined;
  visibleData: ChartInputData;
  handleToggleSeries: (key: string) => void;
}

export function useSeriesToggle({
  series,
  data,
  xDomain,
}: UseSeriesToggleOptions): UseSeriesToggleResult {
  const [seriesOverrides, setSeriesOverrides] = useState<Map<string, boolean>>(() => new Map());

  const handleToggleSeries = (key: string) => {
    setSeriesOverrides((prev) => {
      const next = new Map(prev);
      const declaredActive = series?.find((s) => s.key === key)?.active !== false;
      const currentActive = next.get(key) ?? declaredActive;
      next.set(key, !currentActive);
      return next;
    });
  };

  const computedSeries = useMemo(
    () =>
      series?.map((s) => ({
        ...s,
        active: seriesOverrides.get(s.key) ?? s.active !== false,
      })),
    [series, seriesOverrides],
  );

  const visibleData = useMemo(() => {
    if (!xDomain) return data;
    // Clamp the domain to the data bounds; a negative/out-of-range slice would
    // otherwise silently mis-slice (`slice(-3, 2)`).
    const maxIndex = Math.max(0, data.length - 1);
    const start = clamp(Math.floor(xDomain[0]), 0, maxIndex);
    const end = clamp(Math.floor(xDomain[1]), start, maxIndex);
    return data.slice(start, end + 1);
  }, [data, xDomain]);

  return { computedSeries, visibleData, handleToggleSeries };
}

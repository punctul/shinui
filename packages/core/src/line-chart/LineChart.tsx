"use client";

import { LineChartBase } from "./LineChartBase";
import type { LineChartProps } from "./types";

/**
 * Cartesian line chart. Shares its render engine with `AreaChart` through the
 * internal `LineChartBase`, so both surfaces stay behaviorally identical.
 */
export function LineChart(props: LineChartProps) {
  return <LineChartBase {...props} mode="line" />;
}

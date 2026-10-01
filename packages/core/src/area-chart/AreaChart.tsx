"use client";

import type { LineChartProps } from "../line-chart";
import { LineChartBase } from "../line-chart/LineChartBase";

export interface AreaChartProps extends LineChartProps {
  /** Maximum opacity of area fill gradient at the top (default: 0.3) */
  gradientOpacity?: number;
}

/**
 * Cartesian area chart. Renders the shared line engine in `area` mode, adding
 * a gradient fill without duplicating the line chart implementation.
 */
export function AreaChart({ gradientOpacity = 0.3, ...props }: AreaChartProps) {
  return <LineChartBase {...props} mode="area" gradientOpacity={gradientOpacity} />;
}

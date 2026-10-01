import type { ShinColorProp } from "@punctul/tokens";
import type { ReactNode } from "react";

export interface ChartDataPoint {
  label?: string | number | undefined;
  value: number;
  [key: string]: unknown;
}

export interface ChartSeries {
  key: string;
  label: string;
  color?: ShinColorProp | undefined;
  active?: boolean | undefined;
}

export interface ChartPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface ChartFitProps {
  /**
   * Stretch the chart to fill its container width. The chart height follows
   * the configured design width/height ratio, so the whole graphic scales
   * proportionally instead of keeping a fixed pixel height.
   */
  fullWidth?: boolean | undefined;
}

/** Shared async/empty surface for every chart family. */
export interface ChartStateProps {
  /** Show a loading placeholder instead of chart marks. */
  loading?: boolean | undefined;
  /** Error message; when not nullish, renders the error placeholder. */
  error?: ReactNode | undefined;
  /** Custom message for the empty state. */
  emptyContent?: ReactNode | undefined;
}

export interface ChartGridConfig {
  /** Render horizontal Y-axis gridlines (default: true) */
  horizontal?: boolean | undefined;
  /** Render vertical X-axis gridlines (default: false) */
  vertical?: boolean | undefined;
  /** SVG stroke-dasharray pattern (default: "3 3") */
  strokeDasharray?: string | undefined;
  /** Stroke color override or CSS custom property */
  stroke?: string | undefined;
}

export interface ChartLegendItem {
  key: string;
  label: string;
  color: ShinColorProp;
  active?: boolean | undefined;
  value?: string | number | undefined;
}

export interface ChartTooltipItem {
  label: string;
  value: number | string;
  color?: ShinColorProp | undefined;
}

export interface ChartTooltipData {
  x: number;
  y: number;
  title?: string | undefined;
  items: ChartTooltipItem[];
}

export const DEFAULT_SERIES_COLORS = [
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "chart-6",
  "chart-7",
  "chart-8",
] as const;

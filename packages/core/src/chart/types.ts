import type { ShinColorProp } from "@punctul/tokens";
import type { ReactNode } from "react";

export interface ChartDataPoint {
  label?: string | number | undefined;
  value: number;
  [key: string]: unknown;
}

export type ChartPattern = 1 | 2 | 3 | 4;

export interface ChartSeries {
  key: string;
  label: string;
  color?: ShinColorProp | undefined;
  active?: boolean | undefined;
  /** Optional stroke dash pattern for line/area series (e.g. "6 4"). */
  dash?: string | undefined;
  /** Optional CVD overlay texture (hatch on fills, dash fallback on strokes). */
  pattern?: ChartPattern | undefined;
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
  /** Optional CVD hatch overlay for the indicator (1-4; pairs with `indicator="rect"`). */
  pattern?: ChartPattern | undefined;
  /** Optional dash pattern for line indicators (e.g. "6 4"). */
  dash?: string | undefined;
  /** Optional marker shape for dot indicators (default: "circle"). */
  shape?: ChartMarkerShape | undefined;
}

export interface ChartTooltipItem {
  label: string;
  value: number | string;
  color?: ShinColorProp | undefined;
  /** Optional CVD hatch overlay for the item swatch (1-4). */
  pattern?: ChartPattern | undefined;
  /** Optional dashed line swatch (e.g. "6 4"); overrides the round swatch. */
  dash?: string | undefined;
  /** Optional marker shape for the item swatch (default: "circle"). */
  shape?: ChartMarkerShape | undefined;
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

export type ChartMarkerShape = "circle" | "square" | "diamond";

/** Localizable screen-reader text for brush zoom (`onBrushChange`). */
export interface ChartBrushLabels {
  /** Pointer and keyboard instructions describing the brush. */
  instructions?: string | undefined;
  /** Announcement after a range is applied (default: "Visible range {from} to {to}"). */
  visibleRange?: ((from: number, to: number) => string) | undefined;
}

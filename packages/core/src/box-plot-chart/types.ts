import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import type { ChartFitProps, ChartStateProps } from "../chart/types";

export interface BoxPlotChartDatum {
  /** Category label rendered under the box. */
  label: string;
  /** Raw observations; the Tukey five-number summary is computed from them. */
  values: readonly number[];
}

export interface BoxPlotChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** One raw sample per category. */
  data: readonly BoxPlotChartDatum[];
  /** SVG width in pixels (default: 480) */
  width?: number | undefined;
  /** SVG height in pixels (default: 240) */
  height?: number | undefined;
  /** Box, whisker, median, and outlier color (default: "primary") */
  color?: ShinColorProp | undefined;
  /** Render horizontal grid lines and value ticks (default: true) */
  showGrid?: boolean | undefined;
  /** Render circles for values outside the Tukey fences (default: true) */
  showOutliers?: boolean | undefined;
  /** Value formatter for box titles and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label for the chart SVG */
  ariaLabel?: string | undefined;
  /** Animate marks in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean | undefined;
  /** Render a semantic data table mirroring the chart data (default: true) */
  accessibleData?: boolean | undefined;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean | undefined;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement> | undefined;
}

import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import type { ChartFitProps, ChartStateProps } from "../chart/types";

export interface WaterfallChartDatum {
  /** Category label rendered under the bar. */
  label: string;
  /** Signed change for this step; positive raises the running total. */
  value: number;
}

export interface WaterfallChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Ordered cumulative steps, each with a signed change. */
  data: readonly WaterfallChartDatum[];
  /** SVG width in pixels (default: 480) */
  width?: number | undefined;
  /** SVG height in pixels (default: 240) */
  height?: number | undefined;
  /** Bar color for positive deltas (default: "success") */
  increaseColor?: ShinColorProp | undefined;
  /** Bar color for negative deltas (default: "danger") */
  decreaseColor?: ShinColorProp | undefined;
  /** Render horizontal grid lines (default: true) */
  showGrid?: boolean | undefined;
  /** Render category labels under the bars (default: true) */
  showLabels?: boolean | undefined;
  /** Value formatter for bar titles and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label for the chart SVG */
  ariaLabel?: string | undefined;
  /** Animate bars in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean | undefined;
  /** Render a semantic data table mirroring the chart data (default: true) */
  accessibleData?: boolean | undefined;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean | undefined;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement> | undefined;
}

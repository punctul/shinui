import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import type { ChartLegendProps } from "../chart/parts/ChartLegend";
import type { ChartReferenceArea } from "../chart/parts/ChartReferenceAreas";
import type { ChartReferenceLine } from "../chart/parts/ChartReferenceLines";
import type {
  ChartBrushLabels,
  ChartDataPoint,
  ChartFitProps,
  ChartGridConfig,
  ChartPadding,
  ChartSeries,
  ChartStateProps,
} from "../chart/types";

export interface LineChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Single series data points, numbers, or multi-series record objects */
  data: readonly (number | ChartDataPoint | Record<string, unknown>)[];
  /** Multi-series definitions (optional) */
  series?: readonly ChartSeries[] | undefined;
  /** Property key in data records to use as X-axis category/timestamp label */
  xKey?: string | undefined;
  /** SVG width in pixels (default: 480) */
  width?: number | undefined;
  /** SVG height in pixels (default: 240) */
  height?: number | undefined;
  /** Primary stroke color token or CSS variable/color when series is not provided (default: "primary") */
  color?: ShinColorProp | undefined;
  /** Curve interpolation algorithm (default: "monotone") */
  curve?: ("monotone" | "linear") | undefined;
  /** Stroke width in pixels (default: 2) */
  strokeWidth?: number | undefined;
  /** Show point indicator circles (default: true) */
  showDots?: boolean | undefined;
  /** Show coordinate grid lines or detailed grid config (default: true) */
  showGrid?: boolean | ChartGridConfig | undefined;
  /** Show category/timestamp labels along X-axis (default: true) */
  showLabels?: boolean | undefined;
  /** Target maximum number of X-axis tick labels to show (default: 6) */
  xTicksCount?: number | undefined;
  /** Custom formatter for X-axis tick labels */
  formatTickX?: ((val: string | number, index: number) => string | number) | undefined;
  /** Custom formatter for Y-axis tick labels (axis only) */
  formatTickY?: ((val: number) => string | number) | undefined;
  /**
   * Value formatter for tooltips, reference labels, and the accessible data
   * table (default: String(value)). Tooltips and reference labels fall back to
   * `formatTickY` when omitted; axis ticks keep using `formatTickY` and
   * data-table cells only use `formatValue`.
   */
  formatValue?: ((value: number) => string) | undefined;
  /** Show chart legend or detailed legend config (default: false, or auto when series is provided) */
  legend?: boolean | ChartLegendProps | undefined;
  /** Enable hover tracking crosshair & tooltip (default: true) */
  interactive?: boolean | undefined;
  /** Outer padding offsets */
  padding?: ChartPadding | undefined;
  /** Maximum points to render before LTTB downsampling kicks in (default: 500) */
  maxPoints?: number | undefined;
  /** Accessible label for the chart SVG */
  ariaLabel?: string | undefined;
  /** Optional x-axis title rendered below the plot. */
  xAxisLabel?: string | undefined;
  /** Optional y-axis title rendered beside the plot. */
  yAxisLabel?: string | undefined;
  /** Custom label for tooltip value item (default: "Value") */
  tooltipValueLabel?: string | undefined;
  /** Custom prefix for point title when data label is absent (default: "Point") */
  pointLabelPrefix?: string | undefined;
  /** Horizontal reference/threshold lines on the value axis. */
  referenceLines?: readonly ChartReferenceLine[] | undefined;
  /** Shaded reference bands on the value or index axis. */
  referenceAreas?: readonly ChartReferenceArea[] | undefined;
  /** Shares the hover crosshair across charts with the same id. */
  syncId?: string | undefined;
  /** Controlled absolute source-index range (zoom / brush domain). */
  xDomain?: readonly [number, number] | undefined;
  /** Called with the brushed absolute source-index range; a plain click clears it (null). */
  onBrushChange?: ((domain: [number, number] | null) => void) | undefined;
  /** Localized brush instructions and range announcement. */
  brushLabels?: ChartBrushLabels | undefined;
  /** Draw the series in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean | undefined;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean | undefined;
  /** Render the accessible data table visibly below the chart (default: false). */
  showDataTable?: boolean | undefined;
  className?: string | undefined;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement> | undefined;
}

import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, resolveColor, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, CSSProperties, Ref } from "react";
import { memo } from "react";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { renderChartState } from "../chart/parts/ChartState";
import type { ChartFitProps, ChartStateProps } from "../chart/types";
import { defaultFormatValue, toFiniteNumber } from "../chart/utils/chart-utils";

export interface HeatmapDataPoint {
  x: string | number;
  y: string | number;
  value: number;
}

export interface HeatmapChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Array of 2D data points */
  data: readonly HeatmapDataPoint[];
  /** Ordered categorical labels for the horizontal X axis */
  xLabels?: readonly string[];
  /** Ordered categorical labels for the vertical Y axis */
  yLabels?: readonly string[];
  /** Square size of each grid cell in pixels (default: 14) */
  cellSize?: number;
  /** Gap between adjacent cells in pixels (default: 3) */
  gap?: number;
  /** Rounded corner radius on cell rectangles (default: 2) */
  cellRadius?: number;
  /** Primary color scale token or CSS variable/color (default: "primary") */
  color?: ShinColorProp;
  /** Explicit discrete color steps from low to high intensity */
  colorScale?: readonly ShinColorProp[];
  /** Fill color for cells with zero or missing values */
  emptyColor?: ShinColorProp;
  /** Show axis labels (default: true) */
  showLabels?: boolean;
  /** Value formatter for cell titles, legend labels, tooltips, and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate cells popping in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export const HeatmapChart = memo(function HeatmapChart({
  data,
  xLabels: customXLabels,
  yLabels: customYLabels,
  cellSize = 14,
  gap = 3,
  cellRadius = 2,
  color = "primary",
  colorScale,
  emptyColor = "color-mix(in srgb, var(--shin-border) 40%, transparent)",
  showLabels = true,
  formatValue = defaultFormatValue,
  ariaLabel,
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  loading = false,
  error,
  emptyContent,
  className,
  ref,
  ...props
}: HeatmapChartProps) {
  const stateNode = renderChartState({
    loading,
    error,
    empty: data.length === 0,
    width: 320,
    height: 160,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const xLabels = customXLabels ?? Array.from(new Set(data.map((d) => String(d.x))));
  const yLabels = customYLabels ?? Array.from(new Set(data.map((d) => String(d.y))));

  const leftPadding = showLabels ? 36 : 0;
  const topPadding = showLabels ? 24 : 0;

  const width = leftPadding + xLabels.length * (cellSize + gap);
  const height = topPadding + yLabels.length * (cellSize + gap);

  const valueMap = new Map<string, Map<string, number>>();
  let maxVal = -Infinity;
  let minVal = Infinity;
  for (const d of data) {
    const xKey = String(d.x);
    const yKey = String(d.y);
    const value = toFiniteNumber(d.value);
    let rowMap = valueMap.get(xKey);
    if (!rowMap) {
      rowMap = new Map<string, number>();
      valueMap.set(xKey, rowMap);
    }
    rowMap.set(yKey, value);
    if (value > maxVal) maxVal = value;
    if (value < minVal) minVal = value;
  }
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) {
    minVal = 0;
    maxVal = 1;
  }
  const valueSpan = maxVal - minVal || 1;
  const legendGradient =
    colorScale && colorScale.length > 0
      ? `linear-gradient(to right, ${colorScale
          .map((entry) => resolveColor(entry) ?? String(entry))
          .join(", ")})`
      : "linear-gradient(to right, color-mix(in srgb, var(--shin-c) 20%, transparent), var(--shin-c))";

  return (
    <div
      className={cn("shin-heatmap-chart-container", className)}
      style={fullWidth ? undefined : { maxWidth: width }}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={ariaLabel ?? "Heatmap activity matrix"}
        className="shin-chart-svg"
        ref={ref}
        {...props}
      >
        {showLabels &&
          xLabels.map((xlabel, cIdx) => {
            const x = leftPadding + cIdx * (cellSize + gap) + cellSize / 2;
            return (
              <text
                key={`xlabel-${xlabel}-${cIdx}`}
                x={x}
                y={topPadding - 8}
                textAnchor="middle"
                className="shin-heatmap-chart-label"
              >
                {xlabel}
              </text>
            );
          })}

        {showLabels &&
          yLabels.map((ylabel, rIdx) => {
            const y = topPadding + rIdx * (cellSize + gap) + cellSize / 2 + 4;
            return (
              <text
                key={`ylabel-${ylabel}-${rIdx}`}
                x={leftPadding - 8}
                y={y}
                textAnchor="end"
                className="shin-heatmap-chart-label"
              >
                {ylabel}
              </text>
            );
          })}

        {yLabels.map((ylabel, rIdx) => {
          const y = topPadding + rIdx * (cellSize + gap);

          return xLabels.map((xlabel, cIdx) => {
            const x = leftPadding + cIdx * (cellSize + gap);
            const rawVal = valueMap.get(xlabel)?.get(ylabel);
            const hasValue = rawVal !== undefined;
            const val = rawVal ?? 0;
            const normalizedRatio =
              maxVal === minVal ? (val === 0 ? 0 : 1) : (val - minVal) / valueSpan;

            let cellColor = emptyColor;
            let opacity = 1;

            if (hasValue && (val !== 0 || normalizedRatio > 0)) {
              if (colorScale && colorScale.length > 0) {
                const scaleIdx = Math.min(
                  colorScale.length - 1,
                  Math.max(0, Math.floor(normalizedRatio * colorScale.length)),
                );
                cellColor = colorScale[scaleIdx]!;
              } else {
                cellColor = color;
                opacity = clamp(0.2 + normalizedRatio * 0.8, 0.2, 1);
              }
            }

            return (
              <rect
                key={`cell-${rIdx}-${cIdx}`}
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                rx={cellRadius}
                opacity={opacity}
                data-heatmap-cell="true"
                data-row-index={rIdx}
                data-col-index={cIdx}
                data-cell-x={xlabel}
                data-cell-y={ylabel}
                data-cell-value={val}
                data-cell-color={String(cellColor)}
                className="shin-heatmap-chart-cell"
                {...getColorProps(cellColor, {
                  "--shin-stagger": String(Math.min(rIdx * xLabels.length + cIdx, 40)),
                } as CSSProperties)}
              >
                <title>{`${xlabel}, ${ylabel}: ${formatValue(val)}`}</title>
              </rect>
            );
          });
        })}
      </svg>

      <div className="shin-heatmap-chart-legend" aria-hidden="true">
        <span className="shin-heatmap-chart-legend-label">{formatValue(minVal)}</span>
        <span
          className="shin-heatmap-chart-legend-bar"
          {...getColorProps(color, { background: legendGradient })}
        />
        <span className="shin-heatmap-chart-legend-label">{formatValue(maxVal)}</span>
      </div>

      {accessibleData && (
        <ChartDataTable
          visible={showDataTable}
          columns={["Y", ...xLabels]}
          rows={yLabels.map((yLabel) => [
            yLabel,
            ...xLabels.map((xLabel) => formatValue(valueMap.get(xLabel)?.get(yLabel) ?? 0)),
          ])}
          caption={ariaLabel ?? "Heatmap activity matrix"}
        />
      )}
    </div>
  );
});

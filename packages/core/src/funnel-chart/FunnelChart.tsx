import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartPolygonPatternOverlay } from "../chart/parts/ChartPattern";
import { renderChartState } from "../chart/parts/ChartState";
import { ChartSurface } from "../chart/parts/ChartSurface";
import {
  type ChartFitProps,
  type ChartPattern,
  type ChartStateProps,
  DEFAULT_SERIES_COLORS,
} from "../chart/types";
import { defaultFormatValue, toFiniteNumber, truncateSvgLabel } from "../chart/utils/chart-utils";

export interface FunnelStage {
  label: string;
  value: number;
  color?: ShinColorProp | undefined;
  /** Optional CVD hatch overlay for the stage trapezoid (1-4). */
  pattern?: ChartPattern | undefined;
}

export interface FunnelChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Array of funnel stages ordered from top to bottom */
  data: readonly FunnelStage[];
  /** SVG width in pixels (default: 480) */
  width?: number;
  /** SVG height in pixels (default: 280) */
  height?: number;
  /** Gap between adjacent trapezoid stages in pixels (default: 4) */
  gap?: number;
  /** Render retention or drop-off percentage badges (default: true) */
  showPercentages?: boolean;
  /** Primary theme color token or fallback palette (default: "primary") */
  color?: ShinColorProp | undefined;
  /** Value formatter for stage badges, titles, and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate stages flowing in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function FunnelChart({
  data,
  width = 480,
  height = 280,
  gap = 4,
  showPercentages = true,
  color,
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
}: FunnelChartProps) {
  const stateNode = renderChartState({
    loading,
    error,
    empty: data.length === 0,
    width,
    height,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const stageCount = data.length;
  const maxGapSpace = Math.max(0, height - stageCount);
  const effectiveGap = stageCount > 1 ? Math.min(gap, maxGapSpace / (stageCount - 1)) : gap;
  const stageHeight = Math.max(1, (height - (stageCount - 1) * effectiveGap) / stageCount);
  const resolvedAriaLabel = ariaLabel ?? props["aria-label"] ?? "Conversion funnel";

  const initialVal = Math.max(0, toFiniteNumber(data[0]!.value));
  let maxVal = initialVal;
  for (const d of data) {
    const v = Math.max(0, toFiniteNumber(d.value));
    if (v > maxVal) maxVal = v;
  }
  const scaleDenom = maxVal > 0 ? maxVal : 1;

  const minWidth = 40;
  const chartWidth = Math.max(0, width - 160);

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={
        className ? `shin-funnel-chart-container ${className}` : "shin-funnel-chart-container"
      }
      footer={
        accessibleData ? (
          <ChartDataTable
            visible={showDataTable}
            columns={["Stage", "Value"]}
            rows={data.map((stage) => [stage.label, formatValue(toFiniteNumber(stage.value))])}
            caption={resolvedAriaLabel}
          />
        ) : undefined
      }
    >
      <svg
        {...props}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={resolvedAriaLabel}
        className="shin-chart-svg"
        ref={ref}
      >
        {data.map((stage, idx) => {
          const yTop = idx * (stageHeight + effectiveGap);
          const yBottom = yTop + stageHeight;

          const stageVal = Math.max(0, toFiniteNumber(stage.value));
          const topRatio = Math.max(0.05, stageVal / scaleDenom);
          const nextVal =
            idx < stageCount - 1
              ? Math.max(0, toFiniteNumber(data[idx + 1]!.value))
              : stageVal * 0.85;
          const bottomRatio = Math.max(0.05, nextVal / scaleDenom);

          const wTop = Math.max(minWidth, chartWidth * topRatio);
          const wBottom = Math.max(minWidth, chartWidth * bottomRatio);

          const xTopLeft = (chartWidth - wTop) / 2 + 10;
          const xTopRight = xTopLeft + wTop;
          const xBottomLeft = (chartWidth - wBottom) / 2 + 10;
          const xBottomRight = xBottomLeft + wBottom;

          const stageColor =
            stage.color ?? color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!;

          const pathD = `M ${xTopLeft.toFixed(1)},${yTop.toFixed(1)} L ${xTopRight.toFixed(1)},${yTop.toFixed(1)} L ${xBottomRight.toFixed(1)},${yBottom.toFixed(1)} L ${xBottomLeft.toFixed(1)},${yBottom.toFixed(1)} Z`;

          const conversionFromInitial =
            initialVal > 0 ? Math.round((stageVal / initialVal) * 100) : 0;

          return (
            <g
              key={`funnel-stage-${stage.label}-${idx}`}
              className="shin-funnel-chart-node"
              style={{
                ["--shin-stagger" as string]: String(Math.min(idx, 16)),
              }}
              {...getColorProps(stageColor)}
            >
              <path d={pathD} opacity={0.88} className="shin-funnel-chart-stage">
                <title>{`${stage.label}: ${formatValue(stageVal)} (${conversionFromInitial}%)`}</title>
              </path>
              {stage.pattern !== undefined && (
                <ChartPolygonPatternOverlay
                  points={[
                    [xTopLeft, yTop],
                    [xTopRight, yTop],
                    [xBottomRight, yBottom],
                    [xBottomLeft, yBottom],
                  ]}
                  pattern={stage.pattern}
                />
              )}

              <text
                x={chartWidth + 24}
                y={yTop + stageHeight / 2}
                dominantBaseline="middle"
                className="shin-funnel-chart-label"
              >
                {truncateSvgLabel(stage.label, width - chartWidth - 32)}
              </text>
              <text
                x={chartWidth + 24}
                y={yTop + stageHeight / 2 + 16}
                dominantBaseline="middle"
                className="shin-funnel-chart-badge"
              >
                {formatValue(toFiniteNumber(stage.value))}{" "}
                {showPercentages && `(${conversionFromInitial}%)`}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartSurface>
  );
}

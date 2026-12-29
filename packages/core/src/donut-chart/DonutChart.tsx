import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Fragment } from "react";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartLegend } from "../chart/parts/ChartLegend";
import { CHART_PATTERN_ARC_DASH, chartArcPaths } from "../chart/parts/ChartPattern";
import { renderChartState } from "../chart/parts/ChartState";
import {
  type ChartFitProps,
  type ChartLegendItem,
  type ChartPattern,
  type ChartStateProps,
  DEFAULT_SERIES_COLORS,
} from "../chart/types";
import { toFiniteNumber } from "../chart/utils/chart-utils";

export interface DonutSegment {
  label: string;
  value: number;
  color?: ShinColorProp;
  /** Optional CVD overlay texture for the segment ring (1-4). */
  pattern?: ChartPattern | undefined;
}

export type DonutLegendPosition = "top" | "bottom" | "left" | "right";
export type DonutLegendIndicator = "dot" | "line" | "rect";

export interface DonutChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Single numeric progress value (e.g. 75) */
  value?: number;
  /** Maximum progress value (default: 100) */
  total?: number;
  /** Multi-segment data array (overrides single value if provided) */
  segments?: readonly DonutSegment[];
  /** Outer diameter in pixels (default: 160) */
  size?: number;
  /** Ring stroke thickness (default: 14) */
  strokeWidth?: number;
  /** Primary ring color token or CSS variable/color (default: "primary") */
  color?: ShinColorProp;
  /** Optional custom content rendered in donut center (e.g. metric number) */
  centerContent?: ReactNode;
  /**
   * Value formatter for raw numeric values in the accessible data table
   * (default: String(value)). Legend percentages stay derived from the ratios.
   */
  formatValue?: ((value: number) => string) | undefined;
  /**
   * Render a visual legend. Defaults to true when `segments` is provided,
   * false for a single progress ring.
   */
  showLegend?: boolean;
  /** Legend placement (default: "bottom"). */
  legendPosition?: DonutLegendPosition;
  /** Legend marker shape (default: "dot"). */
  legendIndicator?: DonutLegendIndicator;
  /** Animate rings entering on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Accessible label for the chart SVG (default: "Donut chart") */
  ariaLabel?: string;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function DonutChart({
  value,
  total = 100,
  segments,
  size = 160,
  strokeWidth = 14,
  color = "primary",
  centerContent,
  formatValue,
  showLegend,
  legendPosition = "bottom",
  legendIndicator = "dot",
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  ariaLabel,
  loading = false,
  error,
  emptyContent,
  className,
  ref,
  ...props
}: DonutChartProps) {
  const stateNode = renderChartState({
    loading,
    error,
    empty: value === undefined && (!segments || segments.length === 0),
    width: size,
    height: size,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const radius = Math.max(0, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;

  const safeValue = toFiniteNumber(value);

  // Single progress calculation
  const singleTotal = toFiniteNumber(total, 100);
  const singleRatio = singleTotal > 0 ? clamp(safeValue / singleTotal, 0, 1) : 0;
  const singleOffset = circumference * (1 - singleRatio);

  // Multi-segments calculation (an empty array falls back to the single value).
  const hasSegments = Boolean(segments && segments.length > 0);
  const computedSegments = hasSegments
    ? (() => {
        const segTotal =
          segments!.reduce((sum, s) => sum + Math.max(0, toFiniteNumber(s.value)), 0) || 1;
        let cumulativePercent = 0;

        return segments!.map((s, index) => {
          const ratio = Math.max(0, toFiniteNumber(s.value)) / segTotal;
          const startRatio = cumulativePercent;
          const strokeDasharray = `${circumference * ratio} ${circumference * (1 - ratio)}`;
          const strokeDashoffset = -circumference * cumulativePercent;
          cumulativePercent += ratio;

          const segColor = s.color ?? DEFAULT_SERIES_COLORS[index % DEFAULT_SERIES_COLORS.length]!;

          return {
            ...s,
            ratio,
            startRatio,
            strokeDasharray,
            strokeDashoffset,
            color: segColor,
          };
        });
      })()
    : null;

  const format = (value: number) => (formatValue ? formatValue(value) : value);
  const dataTable = accessibleData
    ? computedSegments
      ? {
          columns: ["Segment", "Value"],
          rows: computedSegments.map((segment) => [
            segment.label,
            format(toFiniteNumber(segment.value)),
          ]),
        }
      : { columns: ["Metric", "Value"], rows: [["Value", format(safeValue)]] }
    : null;

  const accessibleLabel = ariaLabel ?? "Donut chart";
  const legendVisible = showLegend ?? hasSegments;
  const legendItems: readonly ChartLegendItem[] = computedSegments
    ? computedSegments.map((segment, index) => ({
        key: `${segment.label}-${index}`,
        label: segment.label,
        color: segment.color,
        value: `${Math.round(segment.ratio * 100)}%`,
        pattern: segment.pattern,
      }))
    : [
        {
          key: "value",
          label: "Value",
          color,
          value: `${Math.round(singleRatio * 100)}%`,
        },
      ];

  const legend = legendVisible ? (
    <ChartLegend
      className="shin-donut-chart-legend"
      items={legendItems}
      position={legendPosition}
      align="center"
      indicator={legendIndicator}
    />
  ) : null;

  return (
    <div
      className={cn("shin-donut-chart-container", className)}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
      data-legend-position={legendVisible ? legendPosition : undefined}
    >
      <div className="shin-donut-chart-stage">
        {legendVisible && (legendPosition === "top" || legendPosition === "left") && legend}

        <div
          className="shin-donut-chart-ring"
          style={fullWidth ? undefined : { width: size, height: size }}
        >
          <svg
            viewBox={`0 0 ${size} ${size}`}
            width={size}
            height={size}
            role="img"
            aria-label={accessibleLabel}
            ref={ref}
            {...props}
          >
            {/* Background track circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              className="shin-donut-chart-circle-bg shin-arc-track"
            />

            {computedSegments
              ? /* Multi-segment rings */
                computedSegments.map((seg, i) => {
                  const patternPaths =
                    seg.pattern !== undefined
                      ? chartArcPaths(size / 2, size / 2, radius, seg.startRatio, seg.ratio)
                      : [];
                  return (
                    <Fragment key={seg.label ? `${seg.label}-${i}` : `segment-${i}`}>
                      <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                        strokeDasharray={seg.strokeDasharray}
                        strokeDashoffset={seg.strokeDashoffset}
                        data-segmented="true"
                        className="shin-donut-chart-circle"
                        {...getColorProps(seg.color, {
                          "--shin-stagger": String(Math.min(i, 12)),
                        } as CSSProperties)}
                      />
                      {seg.pattern !== undefined &&
                        patternPaths.map((d, pathIndex) => (
                          <path
                            key={`pattern-${pathIndex}`}
                            d={d}
                            className="shin-donut-chart-pattern"
                            strokeWidth={strokeWidth}
                            strokeDasharray={CHART_PATTERN_ARC_DASH[seg.pattern as ChartPattern]}
                            strokeLinecap={seg.pattern === 4 ? "round" : "butt"}
                            {...getColorProps(seg.color)}
                          />
                        ))}
                    </Fragment>
                  );
                })
              : /* Single progress ring */
                singleRatio > 0.001 && (
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={singleOffset}
                    data-ring="value"
                    className="shin-donut-chart-circle"
                    {...getColorProps(color, {
                      "--shin-chart-fill-from": String(circumference),
                    } as CSSProperties)}
                  />
                )}
          </svg>

          {centerContent && (
            <div
              className="shin-donut-chart-content"
              style={{ width: fullWidth ? "100%" : size - strokeWidth * 2 }}
            >
              {centerContent}
            </div>
          )}
        </div>

        {legendVisible && (legendPosition === "bottom" || legendPosition === "right") && legend}
      </div>

      {dataTable && (
        <ChartDataTable
          visible={showDataTable}
          columns={dataTable.columns}
          rows={dataTable.rows}
          caption={accessibleLabel}
        />
      )}
    </div>
  );
}

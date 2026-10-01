import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { ChartDataTable } from "../chart/ChartDataTable";
import { ChartLegend } from "../chart/ChartLegend";
import { renderChartState } from "../chart/ChartState";
import { toFiniteNumber } from "../chart/chart-utils";
import {
  type ChartFitProps,
  type ChartLegendItem,
  type ChartStateProps,
  DEFAULT_SERIES_COLORS,
} from "../chart/types";

export interface DonutSegment {
  label: string;
  value: number;
  color?: ShinColorProp;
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
  showLegend,
  legendPosition = "bottom",
  legendIndicator = "dot",
  animate = true,
  accessibleData = true,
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
  const singleRatio = clamp(safeValue / (toFiniteNumber(total, 100) || 1), 0, 1);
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
          const strokeDasharray = `${circumference * ratio} ${circumference * (1 - ratio)}`;
          const strokeDashoffset = -circumference * cumulativePercent;
          cumulativePercent += ratio;

          const segColor = s.color ?? DEFAULT_SERIES_COLORS[index % DEFAULT_SERIES_COLORS.length]!;

          return {
            ...s,
            ratio,
            strokeDasharray,
            strokeDashoffset,
            color: segColor,
          };
        });
      })()
    : null;

  const dataTable = accessibleData
    ? computedSegments
      ? {
          columns: ["Segment", "Value"],
          rows: computedSegments.map((segment) => [segment.label, toFiniteNumber(segment.value)]),
        }
      : { columns: ["Metric", "Value"], rows: [["Value", safeValue]] }
    : null;

  const accessibleLabel = ariaLabel ?? "Donut chart";
  const legendVisible = showLegend ?? hasSegments;
  const legendItems: readonly ChartLegendItem[] = computedSegments
    ? computedSegments.map((segment, index) => ({
        key: `${segment.label}-${index}`,
        label: segment.label,
        color: segment.color,
        value: `${Math.round(segment.ratio * 100)}%`,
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
                return (
                  <circle
                    key={seg.label ? `${seg.label}-${i}` : `segment-${i}`}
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

      {dataTable && (
        <ChartDataTable
          columns={dataTable.columns}
          rows={dataTable.rows}
          caption={accessibleLabel}
        />
      )}
    </div>
  );
}

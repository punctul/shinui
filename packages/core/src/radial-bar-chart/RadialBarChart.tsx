import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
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

export interface RadialBarItem {
  label: string;
  value: number;
  max?: number;
  color?: ShinColorProp;
  /** Optional CVD overlay texture for the ring arc (1-4). */
  pattern?: ChartPattern | undefined;
}

export type RadialBarLegendPosition = "top" | "bottom" | "left" | "right";
export type RadialBarLegendIndicator = "dot" | "line" | "rect";

export interface RadialBarChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Array of radial progress items */
  data: readonly RadialBarItem[];
  /** Outer diameter in pixels (default: 200) */
  size?: number;
  /** Stroke thickness of each concentric ring (default: 12) */
  strokeWidth?: number;
  /** Gap between adjacent concentric rings (default: 4) */
  gap?: number;
  /** Render a compact legend (default: false) */
  showLegend?: boolean;
  /** Legend placement (default: "bottom"). */
  legendPosition?: RadialBarLegendPosition;
  /** Legend marker shape (default: "dot"). */
  legendIndicator?: RadialBarLegendIndicator;
  /**
   * Value formatter for raw numeric values in the accessible data table
   * (default: String(value)). Legend percentages stay derived from the ratios.
   */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate the rings filling in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function RadialBarChart({
  data,
  size = 200,
  strokeWidth = 12,
  gap = 4,
  showLegend = false,
  legendPosition = "bottom",
  legendIndicator = "dot",
  formatValue,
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
}: RadialBarChartProps) {
  const stateNode = renderChartState({
    loading,
    error,
    empty: data.length === 0,
    width: size,
    height: size,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const center = size / 2;
  const naturalStep = strokeWidth + gap;
  const naturalMaxRadius = center - strokeWidth / 2 - 4;
  const naturalCapacity =
    naturalStep > 0 ? Math.max(1, Math.ceil(naturalMaxRadius / naturalStep)) : data.length;
  const shrink = data.length > naturalCapacity;
  const ringStep =
    shrink && data.length > 1
      ? Math.min(naturalStep, Math.max(0, (center - 8) / data.length))
      : naturalStep;
  const ringStroke = shrink ? Math.min(strokeWidth, ringStep * 0.8) : strokeWidth;
  const maxRadius = center - ringStroke / 2 - 4;

  const rings = data.map((item, idx) => {
    const radius = maxRadius - idx * ringStep;
    const safeRadius = Math.max(0, radius);
    const circumference = 2 * Math.PI * safeRadius;
    const itemMax = toFiniteNumber(item.max, 100);
    const ratio = itemMax > 0 ? clamp(toFiniteNumber(item.value) / itemMax, 0, 1) : 0;
    const offset = circumference * (1 - ratio);
    const ringColor = item.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!;

    return {
      ...item,
      radius,
      circumference,
      ratio,
      offset,
      color: ringColor,
    };
  });

  // Only rings that are actually drawn (radius > 0) belong in the legend/table.
  const renderedRings = rings.filter((ring) => ring.radius > 0);
  const legendItems: readonly ChartLegendItem[] = renderedRings.map((ring, index) => ({
    key: `legend-${ring.label}-${index}`,
    label: ring.label,
    color: ring.color,
    value: `${Math.round(ring.ratio * 100)}%`,
    pattern: ring.pattern,
  }));

  const legend = showLegend ? (
    <ChartLegend
      className="shin-radial-bar-chart-legend"
      items={legendItems}
      position={legendPosition}
      align="center"
      indicator={legendIndicator}
    />
  ) : null;

  return (
    <div
      className={cn("shin-radial-bar-chart-container", className)}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
      data-legend-position={showLegend ? legendPosition : undefined}
    >
      <div className="shin-radial-bar-chart-stage">
        {showLegend && (legendPosition === "top" || legendPosition === "left") && legend}

        <svg
          viewBox={`0 0 ${size} ${size}`}
          width={size}
          height={size}
          role="img"
          aria-label={ariaLabel ?? "Radial bar chart"}
          ref={ref}
          {...props}
        >
          {rings.map((ring, idx) => {
            if (ring.radius <= 0) return null;
            return (
              <g
                key={`ring-${ring.label}-${idx}`}
                {...getColorProps(ring.color)}
                className="shin-chart-series"
              >
                <circle
                  cx={center}
                  cy={center}
                  r={ring.radius}
                  strokeWidth={ringStroke}
                  className="shin-radial-bar-chart-track shin-arc-track"
                />

                {ring.ratio > 0.001 && (
                  <circle
                    cx={center}
                    cy={center}
                    r={ring.radius}
                    strokeWidth={ringStroke}
                    strokeDasharray={ring.circumference}
                    strokeDashoffset={ring.offset}
                    transform={`rotate(-90 ${center} ${center})`}
                    style={{
                      ["--shin-chart-fill-from" as string]: String(ring.circumference),
                      ["--shin-stagger" as string]: String(Math.min(idx, 12)),
                    }}
                    className="shin-radial-bar-chart-fill shin-arc-fill"
                  />
                )}

                {ring.pattern !== undefined &&
                  ring.ratio > 0.001 &&
                  chartArcPaths(center, center, ring.radius, 0, ring.ratio).map((d, pathIndex) => (
                    <path
                      key={`ring-pattern-${pathIndex}`}
                      d={d}
                      className="shin-radial-bar-chart-pattern"
                      strokeWidth={ringStroke}
                      strokeDasharray={CHART_PATTERN_ARC_DASH[ring.pattern as ChartPattern]}
                      strokeLinecap={ring.pattern === 4 ? "round" : "butt"}
                    />
                  ))}
              </g>
            );
          })}
        </svg>

        {showLegend && (legendPosition === "bottom" || legendPosition === "right") && legend}
      </div>

      {accessibleData && (
        <ChartDataTable
          visible={showDataTable}
          columns={["Category", "Value"]}
          rows={renderedRings.map((item) => [
            item.label,
            formatValue ? formatValue(toFiniteNumber(item.value)) : toFiniteNumber(item.value),
          ])}
          caption={ariaLabel ?? "Radial bar chart"}
        />
      )}
    </div>
  );
}

import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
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

export interface RadialBarItem {
  label: string;
  value: number;
  max?: number;
  color?: ShinColorProp;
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
  /** Accessible label */
  ariaLabel?: string;
  /** Animate the rings filling in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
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
  ariaLabel,
  animate = true,
  accessibleData = true,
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
  const ringStep = strokeWidth + gap;
  const maxRadius = center - strokeWidth / 2 - 4;

  const rings = data.map((item, idx) => {
    const radius = maxRadius - idx * ringStep;
    const safeRadius = Math.max(0, radius);
    const circumference = 2 * Math.PI * safeRadius;
    const itemMax = toFiniteNumber(item.max, 100);
    const ratio = clamp(toFiniteNumber(item.value) / (itemMax || 1), 0, 1);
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
                strokeWidth={strokeWidth}
                className="shin-radial-bar-chart-track shin-arc-track"
              />

              {ring.ratio > 0.001 && (
                <circle
                  cx={center}
                  cy={center}
                  r={ring.radius}
                  strokeWidth={strokeWidth}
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
            </g>
          );
        })}
      </svg>

      {showLegend && (legendPosition === "bottom" || legendPosition === "right") && legend}

      {accessibleData && (
        <ChartDataTable
          columns={["Category", "Value"]}
          rows={renderedRings.map((item) => [item.label, toFiniteNumber(item.value)])}
          caption={ariaLabel ?? "Radial bar chart"}
        />
      )}
    </div>
  );
}

import { clamp, getPolarCoordinates } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import { ChartDataTable } from "../chart/ChartDataTable";
import { renderChartState } from "../chart/ChartState";
import { toFiniteNumber } from "../chart/chart-utils";
import { type ChartFitProps, type ChartStateProps, DEFAULT_SERIES_COLORS } from "../chart/types";

export interface RadarPoint {
  label: string;
  value: number;
}

export interface RadarSeries {
  name: string;
  data: number[];
  color?: ShinColorProp;
}

export interface RadarChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Single series array of data points with label and value */
  data?: readonly RadarPoint[];
  /** Optional multi-series array */
  series?: readonly RadarSeries[];
  /** Labels for multi-series (if series prop is used) */
  labels?: readonly string[];
  /** Chart square dimension in pixels (default: 300) */
  size?: number;
  /** Maximum domain value for normalization (defaults to max in data) */
  max?: number;
  /** Number of concentric polygon grid rings (default: 4) */
  levels?: number;
  /** Primary stroke and fill color token or CSS variable/color (default: "primary") */
  color?: ShinColorProp;
  /** Area fill opacity (default: 0.25) */
  fillOpacity?: number;
  /** Render category labels at outer perimeter (default: true) */
  showLabels?: boolean;
  /** Render indicator dots at data vertices (default: true) */
  showDots?: boolean;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate polygons drawing in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function RadarChart({
  data,
  series,
  labels: customLabels,
  size = 300,
  max: customMax,
  levels = 4,
  color = "primary",
  fillOpacity = 0.25,
  showLabels = true,
  showDots = true,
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
}: RadarChartProps) {
  const loadingNode = renderChartState({
    loading,
    error,
    width: size,
    height: size,
    className,
    fullWidth,
  });
  if (loadingNode) return loadingNode;

  const padding = showLabels ? 48 : 20;
  const radius = Math.max(10, (size - padding * 2) / 2);
  const cx = size / 2;
  const cy = size / 2;

  const categories: readonly string[] =
    customLabels ??
    (data
      ? data.map((d) => d.label)
      : series?.[0]
        ? series[0].data.map((_, i) => String(i + 1))
        : []);
  const numAxes = categories.length;

  const emptyNode = renderChartState({
    empty: numAxes < 3,
    width: size,
    height: size,
    className,
    fullWidth,
    emptyContent,
  });
  if (emptyNode) return emptyNode;

  const datasets: { name: string; values: number[]; color: ShinColorProp }[] = series
    ? series.map((s, idx) => ({
        name: s.name,
        values: s.data.map((v) => toFiniteNumber(v)),
        color: s.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!,
      }))
    : data
      ? [
          {
            name: "Default",
            values: data.map((d) => toFiniteNumber(d.value)),
            color,
          },
        ]
      : [];

  let maxVal = customMax !== undefined ? toFiniteNumber(customMax, 1) || 1 : 0;
  if (customMax === undefined) {
    for (const ds of datasets) {
      for (const rawVal of ds.values.slice(0, numAxes)) {
        const val = Math.max(0, toFiniteNumber(rawVal));
        if (val > maxVal) maxVal = val;
      }
    }
    if (maxVal <= 0) maxVal = 1;
  }

  const angles: number[] = Array.from({ length: numAxes }, (_, i) => {
    return (2 * Math.PI * i) / numAxes - Math.PI / 2;
  });

  return (
    <div
      className={cn("shin-radar-chart-container", className)}
      style={fullWidth ? { width: "100%" } : { width: size, height: size }}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        role="img"
        aria-label={ariaLabel ?? "Radar chart"}
        className="shin-chart-svg"
        ref={ref}
        {...props}
      >
        {Array.from({ length: levels }, (_, lvl) => {
          const rLvl = (radius / levels) * (lvl + 1);
          const gridPoints = angles
            .map((angle) => {
              const [x, y] = getPolarCoordinates(cx, cy, rLvl, angle);
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ");

          return (
            <polygon key={`grid-${lvl}`} points={gridPoints} className="shin-radar-chart-grid" />
          );
        })}

        {angles.map((angle, i) => {
          const [x, y] = getPolarCoordinates(cx, cy, radius, angle);
          return (
            <line
              key={`spoke-${categories[i]}-${angle}`}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              className="shin-radar-chart-spoke"
            />
          );
        })}

        {datasets.map((ds, dsIdx) => {
          const points = ds.values.slice(0, numAxes).map((rawVal, i) => {
            const val = Math.max(0, toFiniteNumber(rawVal));
            const angle = angles[i] ?? -Math.PI / 2;
            const ratio = maxVal > 0 ? clamp(val / maxVal, 0, 1) : 0;
            return getPolarCoordinates(cx, cy, ratio * radius, angle);
          });

          const polygonStr = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

          return (
            <g
              key={`series-${ds.name}-${dsIdx}`}
              {...getColorProps(ds.color)}
              className="shin-chart-series"
            >
              <polygon
                points={polygonStr}
                pathLength={1}
                fillOpacity={fillOpacity}
                strokeWidth={2}
                className="shin-radar-chart-polygon"
              />

              {showDots &&
                points.map(([px, py], pIdx) => (
                  <circle
                    key={`dot-${ds.name}-${dsIdx}-${pIdx}`}
                    cx={px}
                    cy={py}
                    r={3.5}
                    fill="var(--shin-surface)"
                    strokeWidth={2}
                    style={{
                      ["--shin-stagger" as string]: String(Math.min(pIdx, 12)),
                    }}
                    className="shin-radar-chart-dot"
                  />
                ))}
            </g>
          );
        })}

        {showLabels &&
          angles.map((angle, i) => {
            const labelDist = radius + 18;
            const [lx, ly] = getPolarCoordinates(cx, cy, labelDist, angle);
            const labelText = categories[i] ?? "";

            return (
              <text
                key={`label-${labelText}-${angle}`}
                x={lx}
                y={ly + 4}
                textAnchor="middle"
                className="shin-radar-chart-label"
              >
                {labelText}
              </text>
            );
          })}
      </svg>

      {accessibleData && (
        <ChartDataTable
          columns={["Axis", ...datasets.map((ds) => ds.name)]}
          rows={categories.map((category, index) => [
            category,
            ...datasets.map((ds) => ds.values[index] ?? 0),
          ])}
          caption={ariaLabel ?? "Radar chart"}
        />
      )}
    </div>
  );
}

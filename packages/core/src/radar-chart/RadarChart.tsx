import { clamp, getPolarCoordinates } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartPolygonPatternOverlay, resolveSeriesDash } from "../chart/parts/ChartPattern";
import { renderChartState } from "../chart/parts/ChartState";
import {
  type ChartFitProps,
  type ChartPattern,
  type ChartStateProps,
  DEFAULT_SERIES_COLORS,
} from "../chart/types";
import { toFiniteNumber } from "../chart/utils/chart-utils";

export interface RadarPoint {
  label: string;
  value: number;
}

export interface RadarSeries {
  name: string;
  data: number[];
  color?: ShinColorProp;
  /** Optional stroke dash array for the polygon outline. */
  dash?: string | undefined;
  /** Optional CVD hatch overlay for the polygon fill (1-4). */
  pattern?: ChartPattern | undefined;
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
  /** Optional stroke dash array applied to single-series `data` polygons. */
  dash?: string | undefined;
  /** Optional CVD hatch overlay applied to single-series `data` polygons (1-4). */
  pattern?: ChartPattern | undefined;
  /** Area fill opacity (default: 0.25) */
  fillOpacity?: number;
  /** Render category labels at outer perimeter (default: true) */
  showLabels?: boolean;
  /** Render indicator dots at data vertices (default: true) */
  showDots?: boolean;
  /** Value formatter for numeric values in the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate polygons drawing in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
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
  dash,
  pattern,
  fillOpacity = 0.25,
  showLabels = true,
  showDots = true,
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

  const datasets: {
    name: string;
    values: number[];
    color: ShinColorProp;
    dash?: string | undefined;
    pattern?: ChartPattern | undefined;
  }[] = series
    ? series.map((s, idx) => ({
        name: s.name,
        values: s.data.map((v) => toFiniteNumber(v)),
        color: s.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!,
        dash: s.dash,
        pattern: s.pattern,
      }))
    : data
      ? [
          {
            name: "Default",
            values: data.map((d) => toFiniteNumber(d.value)),
            color,
            dash,
            pattern,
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

  const safeLevels = Math.max(1, Math.floor(toFiniteNumber(levels, 4)));
  const angles: number[] = Array.from({ length: numAxes }, (_, i) => {
    return (2 * Math.PI * i) / numAxes - Math.PI / 2;
  });

  return (
    <div
      className={cn("shin-radar-chart-container", className)}
      style={fullWidth ? { width: "100%" } : undefined}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
    >
      <div
        className="shin-radar-chart-stage"
        style={fullWidth ? { width: "100%" } : { width: size, height: size }}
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
          {Array.from({ length: safeLevels }, (_, lvl) => {
            const rLvl = (radius / safeLevels) * (lvl + 1);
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
            const points: [number, number][] = Array.from({ length: numAxes }, (_, i) => {
              const val = Math.max(0, toFiniteNumber(ds.values[i] ?? 0));
              const angle = angles[i] ?? -Math.PI / 2;
              const ratio = maxVal > 0 ? clamp(val / maxVal, 0, 1) : 0;
              const [px, py] = getPolarCoordinates(cx, cy, ratio * radius, angle);
              return [px, py];
            });

            const polygonStr = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
            const dash = resolveSeriesDash(ds.dash, ds.pattern);

            return (
              <g
                key={`series-${ds.name}-${dsIdx}`}
                {...getColorProps(ds.color)}
                className="shin-chart-series"
              >
                <polygon
                  points={polygonStr}
                  pathLength={dash === undefined ? 1 : undefined}
                  fillOpacity={fillOpacity}
                  strokeWidth={2}
                  strokeDasharray={dash}
                  data-dashed={dash !== undefined ? "true" : undefined}
                  className="shin-radar-chart-polygon"
                />
                {ds.pattern !== undefined && (
                  <ChartPolygonPatternOverlay points={points} pattern={ds.pattern} />
                )}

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
      </div>

      {accessibleData && (
        <ChartDataTable
          visible={showDataTable}
          columns={["Axis", ...datasets.map((ds) => ds.name)]}
          rows={categories.map((category, index) => [
            category,
            ...datasets.map((ds) => {
              const value = ds.values[index] ?? 0;
              return formatValue ? formatValue(value) : value;
            }),
          ])}
          caption={ariaLabel ?? "Radar chart"}
        />
      )}
    </div>
  );
}

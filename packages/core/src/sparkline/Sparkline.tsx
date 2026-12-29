import { getLinearPath, getLinearScale, getMonotoneSplinePath } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, resolveColor, type ShinColorProp } from "@punctul/tokens";
import { type ComponentProps, type Ref, useId } from "react";
import type { ChartDataPoint, ChartFitProps } from "../chart/types";
import { normalizeData } from "../chart/utils/chart-utils";

export interface SparklineProps extends ComponentProps<"svg">, ChartFitProps {
  /** Array of numeric values or data points */
  data: readonly (number | ChartDataPoint)[];
  /** Viewport width in pixels (default: 120) */
  width?: number;
  /** Viewport height in pixels (default: 36) */
  height?: number;
  /** Stroke color token or CSS variable/color (default: "primary") */
  color?: ShinColorProp;
  /** Line stroke width (default: 2) */
  strokeWidth?: number;
  /** Curve interpolation algorithm (default: "monotone") */
  curve?: "monotone" | "linear";
  /** Render shaded area beneath sparkline (default: true) */
  showArea?: boolean;
  /** Render min/max or endpoint dots (default: false) */
  showPoints?: boolean;
  /** Draw the line in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Accessible label for the sparkline SVG */
  ariaLabel?: string;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function Sparkline({
  data,
  width = 120,
  height = 36,
  color = "primary",
  strokeWidth = 2,
  curve = "monotone",
  showArea = true,
  showPoints = false,
  animate = true,
  fullWidth = false,
  ariaLabel,
  className,
  ref,
  ...props
}: SparklineProps) {
  const gradientId = useId();
  const normalized = normalizeData(data);
  // resolveColor kept: raw color string needed for gradient stops
  const resolvedColor = resolveColor(color, "primary");

  if (normalized.length === 0) {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className={cn("shin-sparkline", className)}
        data-fit={fullWidth ? "full" : undefined}
        ref={ref}
        {...props}
      />
    );
  }

  const padding = 4;
  let minVal = Infinity;
  let maxVal = -Infinity;
  for (let i = 0; i < normalized.length; i++) {
    const val = normalized[i]!.value;
    if (val < minVal) minVal = val;
    if (val > maxVal) maxVal = val;
  }
  if (!Number.isFinite(minVal)) minVal = 0;
  if (!Number.isFinite(maxVal)) maxVal = 1;
  if (maxVal <= minVal) maxVal = minVal + 1;

  const scaleX = getLinearScale([0, normalized.length - 1], [padding, width - padding]);
  const scaleY = getLinearScale([minVal, maxVal], [height - padding, padding]);

  const points: [number, number][] = normalized.map((d, i) => [scaleX(i), scaleY(d.value)]);

  const linePath = curve === "monotone" ? getMonotoneSplinePath(points) : getLinearPath(points);

  const firstPoint = points[0]!;
  const lastPoint = points[points.length - 1]!;
  const areaPath = `${linePath} L ${lastPoint[0]},${height} L ${firstPoint[0]},${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("shin-sparkline", className)}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
      role="img"
      aria-label={
        ariaLabel ??
        (props["aria-label"] as string | undefined) ??
        `Trend chart from ${minVal} to ${maxVal}`
      }
      ref={ref}
      {...props}
    >
      <defs>
        {showArea && (
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={resolvedColor} stopOpacity={0.25} />
            <stop offset="100%" stopColor={resolvedColor} stopOpacity={0.0} />
          </linearGradient>
        )}
      </defs>

      <g {...getColorProps(color)} className="shin-chart-series">
        {showArea && <path d={areaPath} fill={`url(#${gradientId})`} className="shin-chart-area" />}

        <path
          d={linePath}
          pathLength={1}
          strokeWidth={strokeWidth}
          className="shin-sparkline-line"
        />

        {(showPoints || points.length === 1) && points.length > 0 && (
          <circle
            key="sparkline-endpoint"
            cx={lastPoint[0]}
            cy={lastPoint[1]}
            r={3}
            className="shin-sparkline-point"
          />
        )}
      </g>
    </svg>
  );
}

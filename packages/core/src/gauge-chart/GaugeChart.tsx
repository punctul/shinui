import { clamp, degreesToRadians, getPolarCoordinates } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, ReactNode, Ref } from "react";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { renderChartState } from "../chart/parts/ChartState";
import type { ChartFitProps, ChartStateProps } from "../chart/types";
import { toFiniteNumber } from "../chart/utils/chart-utils";

export interface GaugeThreshold {
  value: number;
  color: ShinColorProp;
}

export interface GaugeChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Numeric progress value */
  value: number;
  /** Minimum domain value (default: 0) */
  min?: number;
  /** Maximum domain value (default: 100) */
  max?: number;
  /** Viewport diameter in pixels (default: 180) */
  size?: number;
  /** Dial stroke thickness in pixels (default: 14) */
  strokeWidth?: number;
  /** Sweep angle of the gauge in degrees (default: 240) */
  sweepAngle?: number;
  /** Primary stroke fill color token or CSS variable/color (default: "primary") */
  color?: ShinColorProp | undefined;
  /** Color threshold zones */
  thresholds?: readonly GaugeThreshold[] | undefined;
  /** Draw threshold tick marks across the arc (default: true) */
  showThresholdTicks?: boolean | undefined;
  /** Extra inward/outward tick length around the stroke in px (default: 2, clamped to the SVG box). */
  thresholdTickOverhang?: number | undefined;
  /** Optional custom content rendered in gauge center */
  centerContent?: ReactNode;
  /** Value formatter for numeric values in the aria-label, caption, and accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate the arc sweeping in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

function createArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const [x1, y1] = getPolarCoordinates(cx, cy, radius, startAngle);
  const [x2, y2] = getPolarCoordinates(cx, cy, radius, endAngle);
  const delta = endAngle - startAngle;
  const largeArcFlag = delta > Math.PI ? 1 : 0;

  return `M ${x1.toFixed(2)},${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)},${y2.toFixed(2)}`;
}

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  size = 180,
  strokeWidth = 14,
  sweepAngle = 240,
  color = "primary",
  thresholds,
  showThresholdTicks = true,
  thresholdTickOverhang = 2,
  centerContent,
  formatValue,
  ariaLabel,
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  loading = false,
  error,
  className,
  ref,
  ...props
}: GaugeChartProps) {
  const stateNode = renderChartState({
    loading,
    error,
    width: size,
    height: size,
    className,
    fullWidth,
  });
  if (stateNode) return stateNode;

  const safeValue = toFiniteNumber(value);
  const safeMin = toFiniteNumber(min);
  const safeMax = toFiniteNumber(max, 100);
  // A single SVG arc cannot represent a full 360° sweep (start === end).
  const safeSweep = Math.min(359.9, Math.max(1, toFiniteNumber(sweepAngle, 240)));

  const cx = size / 2;
  const cy = size / 2;
  const radius = Math.max(10, (size - strokeWidth) / 2);

  const gapAngle = 360 - safeSweep;
  const startDeg = 90 + gapAngle / 2;
  const endDeg = startDeg + safeSweep;

  const startRad = degreesToRadians(startDeg);
  const endRad = degreesToRadians(endDeg);

  const trackPath = createArc(cx, cy, radius, startRad, endRad);

  const span = safeMax - safeMin;
  const ratio = span > 0 ? clamp((safeValue - safeMin) / span, 0, 1) : 0;

  let activeColor = color;
  if (thresholds && thresholds.length > 0) {
    const sorted = thresholds.toSorted((a, b) => toFiniteNumber(a.value) - toFiniteNumber(b.value));
    for (const t of sorted) {
      if (safeValue >= toFiniteNumber(t.value)) {
        activeColor = t.color;
      }
    }
  }

  const format = (raw: number) => (formatValue ? formatValue(raw) : raw);
  const gaugeLabel = ariaLabel ?? `Gauge value: ${format(safeValue)} of ${format(safeMax)}`;

  return (
    <div
      className={cn("shin-gauge-chart-container", className)}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
      style={fullWidth ? { width: "100%" } : undefined}
    >
      <div
        className="shin-gauge-chart-stage"
        style={fullWidth ? { width: "100%" } : { width: size, height: size }}
      >
        <svg
          viewBox={`0 0 ${size} ${size}`}
          width={size}
          height={size}
          role="img"
          aria-label={gaugeLabel}
          className="shin-chart-svg"
          ref={ref}
          {...props}
        >
          <path
            d={trackPath}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="shin-gauge-chart-track shin-arc-track"
          />

          {/* Threshold ticks make the color bands legible instead of only
              changing the arc color after the fact. */}
          {showThresholdTicks &&
            thresholds?.map((threshold, index) => {
              const thresholdRatio =
                span > 0 ? clamp((toFiniteNumber(threshold.value) - safeMin) / span, 0, 1) : 0;
              // Polar helpers expect radians; using degrees here rotated every
              // tick away from the arc. Keep the outer edge inside the SVG box
              // (the chart SVG uses overflow: visible for labels) and let the
              // overhang grow inward.
              const angle = startRad + degreesToRadians(thresholdRatio * safeSweep);
              const innerRadius = Math.max(0, radius - strokeWidth / 2 - thresholdTickOverhang);
              const outerRadius = Math.max(
                innerRadius,
                Math.min(size / 2 - 2, radius + strokeWidth / 2 + thresholdTickOverhang),
              );
              const [x1, y1] = getPolarCoordinates(cx, cy, innerRadius, angle);
              const [x2, y2] = getPolarCoordinates(cx, cy, outerRadius, angle);
              return (
                <line
                  key={`gauge-threshold-${index}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  className="shin-gauge-chart-threshold-tick"
                  {...getColorProps(threshold.color)}
                />
              );
            })}

          {ratio > 0.001 && (
            <path
              d={trackPath}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - ratio}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className="shin-gauge-chart-fill shin-arc-fill"
              {...getColorProps(activeColor)}
            />
          )}
        </svg>

        {centerContent && <div className="shin-gauge-chart-content">{centerContent}</div>}
      </div>

      {accessibleData && (
        <ChartDataTable
          visible={showDataTable}
          columns={["Metric", "Value"]}
          rows={[
            ["Value", format(safeValue)],
            ["Min", format(safeMin)],
            ["Max", format(safeMax)],
            ...(thresholds?.map((threshold, index) => [
              `Threshold ${index + 1}`,
              format(toFiniteNumber(threshold.value)),
            ]) ?? []),
          ]}
          caption={gaugeLabel}
        />
      )}
    </div>
  );
}

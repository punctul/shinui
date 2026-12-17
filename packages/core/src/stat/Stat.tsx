import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { Ref } from "react";
import type {
  StatChartProps,
  StatHelpTextProps,
  StatLabelProps,
  StatProps,
  StatTrendProps,
  StatValueProps,
} from "./types";

/**
 * ShinUI Stat Root (Server Component - 0 KB JS client).
 * KPI metric summary card for analytics dashboards.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function StatRoot({
  density = "default",
  color,
  className,
  style,
  children,
  ref,
  ...props
}: StatProps & { ref?: Ref<HTMLDivElement> }) {
  const colorProps = getColorProps(color, style);

  return (
    <div
      ref={ref}
      className={cn("shin-stat", className)}
      data-density={density}
      {...colorProps}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatLabel({
  className,
  children,
  ref,
  ...props
}: StatLabelProps & { ref?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} className={cn("shin-stat-label", className)} {...props}>
      {children}
    </span>
  );
}

export function StatValue({
  unit,
  color,
  animate = false,
  className,
  style,
  children,
  ref,
  ...props
}: StatValueProps & { ref?: Ref<HTMLDivElement> }) {
  const colorProps = getColorProps(color, style);
  const isPrimitiveValue = typeof children === "string" || typeof children === "number";

  return (
    <div
      ref={ref}
      className={cn("shin-stat-value", className)}
      data-animate={animate ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      {isPrimitiveValue && animate ? (
        <span key={String(children)} className="shin-stat-value-text">
          {children}
        </span>
      ) : (
        children
      )}
      {unit && <span className="shin-stat-unit">{unit}</span>}
    </div>
  );
}

export function StatTrend({
  trend,
  value,
  color,
  animate = false,
  className,
  style,
  ref,
  ...props
}: StatTrendProps & { ref?: Ref<HTMLSpanElement> }) {
  const defaultTrendColor = trend === "up" ? "success" : trend === "down" ? "danger" : undefined;
  const colorProps = getColorProps(color ?? defaultTrendColor, style);

  return (
    <span
      ref={ref}
      className={cn("shin-stat-trend", className)}
      data-trend={trend}
      data-animate={animate ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      {trend === "up" && (
        <svg
          className="shin-trend-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="18 15 12 9 6 15" />
        </svg>
      )}
      {trend === "down" && (
        <svg
          className="shin-trend-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      )}
      <span className="shin-sr-text">
        {trend === "up" ? "Increase" : trend === "down" ? "Decrease" : "No change"}
      </span>
      {animate ? (
        <span key={String(value)} className="shin-stat-value-text">
          {value}
        </span>
      ) : (
        value
      )}
    </span>
  );
}

export function StatHelpText({
  className,
  children,
  ref,
  ...props
}: StatHelpTextProps & { ref?: Ref<HTMLParagraphElement> }) {
  return (
    <p ref={ref} className={cn("shin-stat-helptext", className)} {...props}>
      {children}
    </p>
  );
}

export function StatChart({
  className,
  children,
  ref,
  ...props
}: StatChartProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cn("shin-stat-chart", className)} {...props}>
      {children}
    </div>
  );
}

export const Stat = Object.assign(StatRoot, {
  Label: StatLabel,
  Value: StatValue,
  Trend: StatTrend,
  HelpText: StatHelpText,
  Chart: StatChart,
});

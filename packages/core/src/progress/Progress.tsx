import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { type CSSProperties, useId } from "react";
import type { ProgressProps } from "./types";

/**
 * ShinUI Progress (Pure Server Component - 0 KB JS client).
 * Accessible progress bar supporting determinate values, indeterminate buffers,
 * intent color variants, semantic color tokens, and density scales.
 */
export function Progress({
  className,
  value = 0,
  max = 100,
  indeterminate = false,
  variant,
  color,
  density = "default",
  showValue = false,
  formatValue,
  label,
  indeterminateLabel = "Loading...",
  style,
  ...props
}: ProgressProps) {
  const numericValue = Number.isFinite(value) ? value : 0;
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0;
  const percentage = safeMax > 0 ? clamp((numericValue / safeMax) * 100, 0, 100) : 0;
  const formattedText = formatValue ? formatValue(numericValue, max) : `${Math.round(percentage)}%`;
  const labelId = `shin-progress-label-${useId()}`;

  const colorProps = getColorProps(color, style);
  const effectiveVariant = variant ?? (colorProps["data-color"] ? undefined : "primary");

  const trackStyle: CSSProperties = {
    ["--shin-progress-scale" as string]: String(percentage / 100),
    ...(colorProps.style ?? {}),
  };

  return (
    <div
      className={cn("shin-progress-container", className)}
      data-density={density}
      data-color={colorProps["data-color"]}
    >
      {(label || showValue) && (
        <div className="shin-progress-header">
          {label && (
            <span id={labelId} className="shin-progress-label">
              {label}
            </span>
          )}
          {showValue && !indeterminate && (
            <span className="shin-progress-value-text" aria-hidden="true">
              {formattedText}
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-valuenow={
          indeterminate || safeMax <= 0
            ? undefined
            : Number(clamp(numericValue, 0, safeMax).toFixed(4))
        }
        aria-valuemin={0}
        aria-valuemax={safeMax > 0 ? safeMax : undefined}
        aria-valuetext={indeterminate ? indeterminateLabel : formattedText}
        aria-busy={indeterminate ? true : undefined}
        className="shin-progress-track"
        style={trackStyle}
        data-variant={effectiveVariant}
        data-color={colorProps["data-color"]}
        data-indeterminate={indeterminate ? "true" : undefined}
        {...props}
      >
        <div className="shin-progress-indicator" />
      </div>
    </div>
  );
}

import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { Button } from "../../button";
import type { ChartLegendItem } from "../types";

export interface ChartLegendProps {
  /** Array of legend items with label, color, key, and active status */
  items: readonly ChartLegendItem[];
  /** Layout position relative to the chart (default: "top") */
  position?: ("top" | "bottom" | "left" | "right") | undefined;
  /** Alignment along the axis (default: "end") */
  align?: ("start" | "center" | "end") | undefined;
  /** Shape of the color indicator (default: "dot") */
  indicator?: ("dot" | "line" | "rect") | undefined;
  /** Callback triggered when clicking on a legend item */
  onToggle?: ((key: string) => void) | undefined;
  /** Callback triggered on legend item hover/focus to highlight a series */
  onHoverSeries?: ((key: string | null) => void) | undefined;
  /** Accessible name for the legend list (default: "Chart legend"). */
  ariaLabel?: string | undefined;
  /** Builds the toggle button label for a series (default: `Toggle series ${label}`). */
  toggleLabel?: ((label: string) => string) | undefined;
  /** Custom container class */
  className?: string | undefined;
}

/**
 * ChartLegend - Clean, accessible chart legend component.
 * Supports static RSC mode and interactive client toggling.
 */
export function ChartLegend({
  items,
  position = "top",
  align = "end",
  indicator = "dot",
  onToggle,
  onHoverSeries,
  ariaLabel = "Chart legend",
  toggleLabel,
  className,
}: ChartLegendProps) {
  if (items.length === 0) return null;

  return (
    <ul
      className={cn("shin-chart-legend", className)}
      data-position={position}
      data-align={align}
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = item.active !== false;

        const content = (
          <>
            <span
              className={cn(
                "shin-chart-legend-indicator",
                item.pattern !== undefined && "shin-chart-pattern",
              )}
              data-indicator={indicator}
              data-pattern={item.pattern}
              data-shape={item.shape}
              data-dash={indicator === "line" && item.dash ? "true" : undefined}
              {...getColorProps(item.color)}
              aria-hidden="true"
            >
              {indicator === "line" && item.dash ? (
                <svg
                  className="shin-chart-legend-dash"
                  width="14"
                  height="4"
                  viewBox="0 0 14 4"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="2"
                    x2="14"
                    y2="2"
                    stroke="var(--shin-c)"
                    strokeWidth="2.5"
                    strokeDasharray={item.dash}
                  />
                </svg>
              ) : null}
            </span>
            <span className="shin-chart-legend-label">{item.label}</span>
            {item.value !== undefined && (
              <span className="shin-chart-legend-value">{item.value}</span>
            )}
          </>
        );

        if (onToggle) {
          return (
            <li key={item.key} className="shin-chart-legend-li">
              <Button
                variant="ghost"
                density="ultra"
                color={isActive ? undefined : "muted"}
                className="shin-chart-legend-toggle"
                data-inactive={!isActive ? "true" : undefined}
                aria-pressed={isActive}
                aria-label={toggleLabel?.(item.label) ?? `Toggle series ${item.label}`}
                onClick={() => onToggle(item.key)}
                onPointerEnter={onHoverSeries ? () => onHoverSeries(item.key) : undefined}
                onPointerLeave={onHoverSeries ? () => onHoverSeries(null) : undefined}
                onFocus={onHoverSeries ? () => onHoverSeries(item.key) : undefined}
                onBlur={onHoverSeries ? () => onHoverSeries(null) : undefined}
              >
                {content}
              </Button>
            </li>
          );
        }

        return (
          <li
            key={item.key}
            data-inactive={!isActive ? "true" : undefined}
            className="shin-chart-legend-item"
            onPointerEnter={onHoverSeries ? () => onHoverSeries(item.key) : undefined}
            onPointerLeave={onHoverSeries ? () => onHoverSeries(null) : undefined}
          >
            {content}
          </li>
        );
      })}
    </ul>
  );
}

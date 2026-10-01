import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";

type ChartPlaceholderState = "loading" | "error" | "empty";

export interface ChartPlaceholderProps {
  /** Viewport width in pixels (matches the chart's `width` prop). */
  width: number;
  /** Viewport height in pixels (matches the chart's `height` prop). */
  height: number;
  /** Which non-data state to display. */
  state: ChartPlaceholderState;
  /** Custom message; falls back to a sensible default per state. */
  message?: ReactNode | undefined;
  /** Container class forwarded from the chart. */
  className?: string | undefined;
  /** Fill the container width and reserve height through the design ratio. */
  fullWidth?: boolean | undefined;
}

const DEFAULT_MESSAGES: Record<ChartPlaceholderState, string> = {
  loading: "Loading…",
  error: "Unable to load chart data",
  empty: "No data available",
};

/**
 * Consistent loading / error / empty affordance shared by the cartesian charts.
 * Announces state to assistive technology (`status` / `alert`) and marks the
 * region busy while loading.
 */
export function ChartPlaceholder({
  width,
  height,
  state,
  message,
  className,
  fullWidth = false,
}: ChartPlaceholderProps) {
  const text =
    message === undefined || message === null || message === "" ? DEFAULT_MESSAGES[state] : message;

  return (
    <div
      className={cn("shin-chart-container", "shin-chart-state", className)}
      style={fullWidth ? { aspectRatio: `${width} / ${height}` } : { maxWidth: width, height }}
      data-state={state}
      data-fit={fullWidth ? "full" : undefined}
      role={state === "error" ? "alert" : "status"}
      aria-live={state === "loading" ? "polite" : undefined}
      aria-busy={state === "loading" ? "true" : undefined}
    >
      <span className="shin-chart-state-text">{text}</span>
    </div>
  );
}

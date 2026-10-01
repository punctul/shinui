import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";

type ChartLegendPosition = "top" | "right" | "bottom" | "left";

export interface ChartSurfaceProps {
  /** Design width used for the container cap and full-width aspect ratio. */
  width: number;
  /** Stretch to the container width. */
  fullWidth?: boolean | undefined;
  /** Enable entrance animation attributes. */
  animate?: boolean | undefined;
  /** Component-specific root class merged after `shin-chart-container`. */
  className?: string | undefined;
  /** Optional orientation flag for horizontal charts. */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Legend node placed in one of the four slots. */
  legend?: ReactNode;
  /** Legend slot (default: top). */
  legendPosition?: ChartLegendPosition | undefined;
  /** Visually hidden live region (brush range announcements). */
  liveRegion?: ReactNode;
  /** Optional table/footer rendered below the plot. */
  footer?: ReactNode;
  /** Tooltip node rendered inside the stage. */
  tooltip?: ReactNode;
  /** The SVG plot. */
  children: ReactNode;
}

/**
 * Shared cartesian chart chrome: container sizing, legend placement, stage,
 * tooltip slot, live region and footer. Marks, axes and chart-specific markup
 * stay inside `children`, so this stays bundle-neutral for simple charts.
 */
export function ChartSurface({
  width,
  fullWidth = false,
  animate = false,
  className,
  orientation,
  legend,
  legendPosition = "top",
  liveRegion,
  footer,
  tooltip,
  children,
}: ChartSurfaceProps) {
  return (
    <div
      className={cn("shin-chart-container", className)}
      style={fullWidth ? undefined : { maxWidth: width }}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
      data-orientation={orientation}
    >
      {legendPosition === "top" && legend}

      <div className="shin-chart-row">
        {legendPosition === "left" && legend}
        <div className="shin-chart-stage">
          {children}
          {tooltip}
          {liveRegion}
        </div>
        {legendPosition === "right" && legend}
      </div>

      {footer}
      {legendPosition === "bottom" && legend}
    </div>
  );
}

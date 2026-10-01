import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import { type CSSProperties, memo } from "react";

interface ScatterMarkPoint {
  x: number;
  y: number;
  z?: number | undefined;
  label?: string | undefined;
  series?: string | undefined;
  color?: ShinColorProp | undefined;
}

export interface ScatterMarksProps {
  points: readonly ScatterMarkPoint[];
  projected: readonly { px: number; py: number }[];
  radii: readonly number[];
  pointRadius: number;
  seriesColorMap: ReadonlyMap<string, ShinColorProp | undefined>;
  color: ShinColorProp;
  hoveredSeries?: string | null | undefined;
}

/**
 * Static scatter geometry. Hover dimming lives in CSS (`:has(... :hover)`), so
 * a pointer moving over a 1,000-point plot never reconciles the point tree.
 */
export const ScatterMarks = memo(function ScatterMarks({
  points,
  projected,
  radii,
  pointRadius,
  seriesColorMap,
  color,
  hoveredSeries = null,
}: ScatterMarksProps) {
  return (
    <g className="shin-chart-series">
      {points.map((d, i) => {
        const pointColor =
          d.color ?? (d.series ? seriesColorMap.get(d.series) : undefined) ?? color;
        return (
          <circle
            key={`scatter-point-${i}`}
            cx={projected[i]?.px ?? 0}
            cy={projected[i]?.py ?? 0}
            r={radii[i] ?? pointRadius}
            stroke="var(--shin-surface)"
            strokeWidth={1}
            data-dimmed={hoveredSeries !== null && d.series !== hoveredSeries ? "true" : undefined}
            className="shin-scatter-chart-dot"
            {...getColorProps(pointColor, {
              "--shin-stagger": String(Math.min(i, 24)),
            } as CSSProperties)}
          />
        );
      })}
    </g>
  );
});

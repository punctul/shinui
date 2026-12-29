import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import { type CSSProperties, memo } from "react";
import { chartSeriesHatchUrl } from "../chart/parts/ChartPattern";
import type { ChartPattern } from "../chart/types";
import type { ScatterMarkerShape } from "./use-scatter-chart-layout";

interface ScatterMarkPoint {
  x: number;
  y: number;
  z?: number | undefined;
  label?: string | undefined;
  series?: string | undefined;
  color?: ShinColorProp | undefined;
  shape?: ScatterMarkerShape | undefined;
}

interface ScatterMarksProps {
  points: readonly ScatterMarkPoint[];
  projected: readonly { px: number; py: number }[];
  radii: readonly number[];
  pointRadius: number;
  seriesColorMap: ReadonlyMap<string, ShinColorProp | undefined>;
  seriesIndexMap: ReadonlyMap<string, number>;
  seriesShapeMap: ReadonlyMap<string, ScatterMarkerShape>;
  seriesPatternMap: ReadonlyMap<string, ChartPattern>;
  hatchId: string;
  defaultShape: ScatterMarkerShape;
  defaultPattern?: ChartPattern | undefined;
  defaultPatternUrl?: string | undefined;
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
  seriesIndexMap,
  seriesShapeMap,
  seriesPatternMap,
  hatchId,
  defaultShape,
  defaultPattern,
  defaultPatternUrl,
  color,
  hoveredSeries = null,
}: ScatterMarksProps) {
  return (
    <g className="shin-chart-series">
      {points.map((d, i) => {
        const pointColor =
          d.color ?? (d.series ? seriesColorMap.get(d.series) : undefined) ?? color;
        const seriesShape = d.series ? seriesShapeMap.get(d.series) : undefined;
        const shape = d.shape ?? seriesShape ?? defaultShape;
        const seriesPattern = d.series ? seriesPatternMap.get(d.series) : undefined;
        const pattern = seriesPattern ?? defaultPattern;
        const seriesIndex = d.series ? seriesIndexMap.get(d.series) : undefined;
        const patternUrl =
          pattern !== undefined && d.color !== undefined
            ? undefined
            : pattern !== undefined && seriesIndex !== undefined
              ? chartSeriesHatchUrl(hatchId, seriesIndex, pattern)
              : pattern !== undefined
                ? defaultPatternUrl
                : undefined;
        const cx = projected[i]?.px ?? 0;
        const cy = projected[i]?.py ?? 0;
        const r = radii[i] ?? pointRadius;
        const colorProps = getColorProps(pointColor, {
          "--shin-stagger": String(Math.min(i, 24)),
          ...(patternUrl ? { fill: patternUrl } : {}),
        } as CSSProperties);
        const shared = {
          stroke: "var(--shin-surface)",
          strokeWidth: 1,
          "data-dimmed": hoveredSeries !== null && d.series !== hoveredSeries ? "true" : undefined,
          "data-shape": shape,
          "data-pattern": pattern,
          className: "shin-scatter-chart-dot",
          ...colorProps,
        } as const;
        if (shape === "square") {
          return (
            <rect
              key={`scatter-point-${i}`}
              x={cx - r}
              y={cy - r}
              width={r * 2}
              height={r * 2}
              {...shared}
            />
          );
        }
        if (shape === "diamond") {
          return (
            <path
              key={`scatter-point-${i}`}
              d={`M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`}
              {...shared}
            />
          );
        }
        return <circle key={`scatter-point-${i}`} cx={cx} cy={cy} r={r} {...shared} />;
      })}
    </g>
  );
});

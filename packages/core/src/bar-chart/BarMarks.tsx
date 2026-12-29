import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { CSSProperties } from "react";
import { memo } from "react";
import { chartSeriesHatchUrl } from "../chart/parts/ChartPattern";
import type { ChartDataPoint, ChartSeries } from "../chart/types";
import { DEFAULT_SERIES_COLORS } from "../chart/types";
import { toFiniteNumber } from "../chart/utils/chart-utils";

interface BarMarksProps {
  hasSeries: boolean;
  activeSeries: readonly ChartSeries[];
  normalized: readonly ChartDataPoint[];
  barMode: "grouped" | "stacked";
  isHorizontal: boolean;
  categoryStart: (index: number) => number;
  valueScale: (value: number) => number;
  zero: number;
  slotSize: number;
  barThickness: number;
  barRadius: number;
  subGap: number;
  groupOffset: number;
  stackBases: readonly (readonly number[])[];
  color: ShinColorProp;
  hoveredSeries?: string | null | undefined;
  patternIdPrefix: string;
}

/**
 * Entrance animation origin must sit on the zero baseline. Negative values
 * grow away from the top/right edge of the bar instead of the bottom/left.
 */
function barAnimationOrigin(isHorizontal: boolean, value: number): CSSProperties {
  return {
    transformBox: "fill-box",
    transformOrigin: isHorizontal
      ? value < 0
        ? "right center"
        : "left center"
      : value < 0
        ? "top"
        : "bottom",
  };
}

/**
 * Static bar geometry, deliberately isolated from hover state. Hover dimming is
 * handled by CSS `:has(... :hover)`, so a pointer moving across a 500-bar chart
 * only updates the guide/tooltip instead of reconciling every `<rect>`.
 */
export const BarMarks = memo(function BarMarks({
  hasSeries,
  activeSeries,
  normalized,
  barMode,
  isHorizontal,
  categoryStart,
  valueScale,
  zero,
  slotSize,
  barThickness,
  barRadius,
  subGap,
  groupOffset,
  stackBases,
  color,
  hoveredSeries = null,
  patternIdPrefix,
}: BarMarksProps) {
  if (!hasSeries) {
    return (
      <g {...getColorProps(color)} className="shin-chart-series">
        {normalized.map((d, i) => {
          const slot = categoryStart(i);

          if (isHorizontal) {
            const valueX = valueScale(d.value);
            return (
              <rect
                key={`bar-${i}`}
                x={Math.min(zero, valueX)}
                y={slot + (slotSize - barThickness) / 2}
                width={Math.max(2, Math.abs(zero - valueX))}
                height={barThickness}
                rx={barRadius}
                style={barAnimationOrigin(true, d.value)}
                className="shin-bar-chart-bar"
              />
            );
          }

          const barX = slot + (slotSize - barThickness) / 2;
          const valueY = valueScale(d.value);
          return (
            <rect
              key={`bar-${i}`}
              x={barX}
              y={Math.min(zero, valueY)}
              width={barThickness}
              height={Math.max(2, Math.abs(zero - valueY))}
              rx={barRadius}
              style={barAnimationOrigin(false, d.value)}
              className="shin-bar-chart-bar"
            />
          );
        })}
      </g>
    );
  }

  return (
    <>
      {activeSeries.map((s, sIdx) => {
        const patternUrl =
          s.pattern !== undefined
            ? chartSeriesHatchUrl(patternIdPrefix, sIdx, s.pattern)
            : undefined;
        const rectStyle = (horizontal: boolean, value: number): CSSProperties => {
          const style = barAnimationOrigin(horizontal, value);
          return patternUrl ? { ...style, fill: patternUrl } : style;
        };
        return (
          <g
            key={`bar-series-${s.key}`}
            {...getColorProps(
              s.color ?? DEFAULT_SERIES_COLORS[sIdx % DEFAULT_SERIES_COLORS.length]!,
            )}
            className="shin-chart-series"
            data-dimmed={hoveredSeries !== null && hoveredSeries !== s.key ? "true" : undefined}
          >
            {normalized.map((d, i) => {
              const slot = categoryStart(i);
              const val = toFiniteNumber(d[s.key]);

              if (barMode === "stacked") {
                const base = stackBases[i]?.[sIdx] ?? 0;
                const next = base + val;

                if (isHorizontal) {
                  const x1 = valueScale(Math.min(base, next));
                  const x2 = valueScale(Math.max(base, next));
                  const barW = Math.max(1, x2 - x1);
                  const y = slot + (slotSize - barThickness) / 2;
                  return (
                    <rect
                      key={`stacked-${s.key}-${i}`}
                      x={x1}
                      y={y}
                      width={barW}
                      height={barThickness}
                      rx={barRadius}
                      style={rectStyle(true, val)}
                      className="shin-bar-chart-bar"
                    />
                  );
                }

                const stackedBarX = slot + (slotSize - barThickness) / 2;
                const segmentTopY = valueScale(Math.max(base, next));
                const segmentBottomY = valueScale(Math.min(base, next));
                const barH = Math.max(1, segmentBottomY - segmentTopY);
                return (
                  <rect
                    key={`stacked-${s.key}-${i}`}
                    x={stackedBarX}
                    y={segmentTopY}
                    width={barThickness}
                    height={barH}
                    rx={barRadius}
                    style={rectStyle(false, val)}
                    className="shin-bar-chart-bar"
                  />
                );
              }

              if (isHorizontal) {
                const valueX = valueScale(val);
                const barY = slot + groupOffset + sIdx * (barThickness + subGap);
                return (
                  <rect
                    key={`bar-${s.key}-${i}`}
                    x={Math.min(zero, valueX)}
                    y={barY}
                    width={Math.max(2, Math.abs(zero - valueX))}
                    height={barThickness}
                    rx={barRadius}
                    style={rectStyle(true, val)}
                    className="shin-bar-chart-bar"
                  />
                );
              }

              const barX = slot + groupOffset + sIdx * (barThickness + subGap);
              const valueY = valueScale(val);
              const barY = Math.min(zero, valueY);
              const barH = Math.max(2, Math.abs(zero - valueY));

              return (
                <rect
                  key={`bar-${s.key}-${i}`}
                  x={barX}
                  y={barY}
                  width={barThickness}
                  height={barH}
                  rx={barRadius}
                  style={rectStyle(false, val)}
                  className="shin-bar-chart-bar"
                />
              );
            })}
          </g>
        );
      })}
    </>
  );
});

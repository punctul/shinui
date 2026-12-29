import { getBoxPlotStats, getLinearScale } from "@punctul/shared/math";
import { getColorProps } from "@punctul/tokens";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartGrid } from "../chart/parts/ChartGrid";
import { renderChartState } from "../chart/parts/ChartState";
import { ChartSurface } from "../chart/parts/ChartSurface";
import { defaultFormatValue, truncateSvgLabel } from "../chart/utils/chart-utils";
import type { BoxPlotChartProps } from "./types";

/**
 * Static box-and-whisker chart. Each category's raw sample is reduced to a
 * Tukey five-number summary by `getBoxPlotStats`; categories without finite
 * observations are dropped so one empty series cannot break the value domain.
 */
export function BoxPlotChart({
  data,
  width = 480,
  height = 240,
  color = "primary",
  showGrid = true,
  showOutliers = true,
  formatValue = defaultFormatValue,
  ariaLabel,
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  loading = false,
  error,
  emptyContent,
  className,
  ref,
  ...props
}: BoxPlotChartProps) {
  const series = data.flatMap((item) => {
    const stats = getBoxPlotStats(item.values);
    return stats ? [{ label: item.label, stats }] : [];
  });

  const stateNode = renderChartState({
    loading,
    error,
    empty: series.length === 0,
    width,
    height,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const resolvedAriaLabel = ariaLabel ?? props["aria-label"] ?? "Box plot chart";
  let rawMin = Number.POSITIVE_INFINITY;
  let rawMax = Number.NEGATIVE_INFINITY;
  for (const { stats } of series) {
    if (stats.min < rawMin) rawMin = stats.min;
    if (stats.max > rawMax) rawMax = stats.max;
    if (showOutliers) {
      for (const value of stats.outliers) {
        if (value < rawMin) rawMin = value;
        if (value > rawMax) rawMax = value;
      }
    }
  }
  const pad = rawMax === rawMin ? 1 : (rawMax - rawMin) * 0.05;
  const domainMin = rawMin - pad;
  const domainMax = rawMax + pad;

  const padTop = 16;
  const padBottom = 32;
  const padLeft = 44;
  const padRight = 12;
  const plotTop = padTop;
  const plotBottom = height - padBottom;
  const plotWidth = Math.max(0, width - padLeft - padRight);
  const slot = plotWidth / series.length;
  const boxWidth = Math.max(2, Math.min(28, slot * 0.55));
  const capWidth = Math.max(6, boxWidth * 0.4);

  const scaleY = getLinearScale([domainMin, domainMax], [plotBottom, plotTop]);
  const ticks = Array.from(
    { length: 5 },
    (_, index) => domainMin + ((domainMax - domainMin) * index) / 4,
  );

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={
        className ? `shin-box-plot-chart-container ${className}` : "shin-box-plot-chart-container"
      }
      footer={
        accessibleData ? (
          <ChartDataTable
            columns={["Category", "Min", "Q1", "Median", "Q3", "Max"]}
            rows={series.map(({ label, stats }) => [
              label,
              formatValue(stats.min),
              formatValue(stats.q1),
              formatValue(stats.median),
              formatValue(stats.q3),
              formatValue(stats.max),
            ])}
            caption={resolvedAriaLabel}
            visible={showDataTable}
          />
        ) : undefined
      }
    >
      <svg
        {...props}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={resolvedAriaLabel}
        className="shin-chart-svg"
        ref={ref}
      >
        <ChartGrid
          width={width}
          height={height}
          pad={{ top: padTop, right: padRight, bottom: padBottom, left: padLeft }}
          scaleY={scaleY}
          ticksY={ticks}
          horizontal={showGrid}
          showLabelsY={showGrid}
          stroke="var(--shin-border-subtle)"
        />

        {series.map(({ label, stats }, index) => {
          const centerX = padLeft + slot * (index + 0.5);
          const minY = scaleY(stats.min);
          const maxY = scaleY(stats.max);
          const q1Y = scaleY(stats.q1);
          const q3Y = scaleY(stats.q3);
          const medianY = scaleY(stats.median);

          return (
            <g
              key={`box-plot-${label}-${index}`}
              className="shin-chart-series"
              {...getColorProps(color)}
            >
              <line
                x1={centerX}
                x2={centerX}
                y1={minY}
                y2={maxY}
                className="shin-box-plot-chart-whisker"
              />
              <line
                x1={centerX - capWidth / 2}
                x2={centerX + capWidth / 2}
                y1={minY}
                y2={minY}
                className="shin-box-plot-chart-whisker"
              />
              <line
                x1={centerX - capWidth / 2}
                x2={centerX + capWidth / 2}
                y1={maxY}
                y2={maxY}
                className="shin-box-plot-chart-whisker"
              />
              <rect
                x={centerX - boxWidth / 2}
                y={Math.min(q1Y, q3Y)}
                width={boxWidth}
                height={Math.abs(q1Y - q3Y)}
                rx={2}
                className="shin-box-plot-chart-box"
              >
                <title>
                  {`${label}: min ${formatValue(stats.min)}, Q1 ${formatValue(stats.q1)}, median ${formatValue(stats.median)}, Q3 ${formatValue(stats.q3)}, max ${formatValue(stats.max)}`}
                </title>
              </rect>
              <line
                x1={centerX - boxWidth / 2}
                x2={centerX + boxWidth / 2}
                y1={medianY}
                y2={medianY}
                className="shin-box-plot-chart-median"
              />
              {showOutliers &&
                stats.outliers.map((value, outlierIndex) => (
                  <circle
                    key={`box-plot-outlier-${outlierIndex}`}
                    cx={centerX}
                    cy={scaleY(value)}
                    r={3}
                    className="shin-box-plot-chart-outlier"
                  />
                ))}
            </g>
          );
        })}

        {series.map(({ label }, index) => (
          <text
            key={`box-plot-label-${index}`}
            x={padLeft + slot * (index + 0.5)}
            y={height - padBottom + 18}
            textAnchor="middle"
            className="shin-box-plot-chart-label"
          >
            {truncateSvgLabel(label, slot - 4)}
          </text>
        ))}
      </svg>
    </ChartSurface>
  );
}

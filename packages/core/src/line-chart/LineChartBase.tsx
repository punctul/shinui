"use client";

import { getColorProps, resolveColor } from "@punctul/tokens";
import { useId, useState } from "react";
import { CartesianAxes } from "../chart/CartesianAxes";
import { ChartReferenceAreas } from "../chart/ChartReferenceAreas";
import { renderChartState } from "../chart/ChartState";
import { ChartSurface } from "../chart/ChartSurface";
import { ChartTooltip } from "../chart/ChartTooltip";
import { getSampledIndices } from "../chart/chart-utils";
import { useCartesianChrome } from "../chart/use-cartesian-chrome";
import { useChartInteraction } from "../chart/use-chart-interaction";
import { useChartLayout } from "../chart/use-chart-layout";
import { useSeriesToggle } from "../chart/use-series-toggle";
import type { LineChartProps } from "./types";

export interface LineChartBaseProps extends LineChartProps {
  /** Internal render mode shared by LineChart and AreaChart. */
  mode?: "line" | "area" | undefined;
  /** Maximum opacity of the area fill gradient at the top (area mode only). */
  gradientOpacity?: number | undefined;
}

export function LineChartBase({
  data,
  series,
  xKey,
  width = 480,
  height = 240,
  color = "primary",
  curve = "monotone",
  strokeWidth = 2,
  showDots = true,
  showGrid = true,
  showLabels = true,
  xTicksCount = 6,
  formatTickX,
  formatTickY,
  legend = false,
  interactive = true,
  mode = "line",
  gradientOpacity = 0.3,
  padding: customPadding,
  maxPoints = 500,
  ariaLabel,
  xAxisLabel,
  yAxisLabel,
  loading = false,
  error,
  emptyContent,
  tooltipValueLabel,
  pointLabelPrefix,
  referenceLines = [],
  referenceAreas = [],
  syncId,
  xDomain,
  onBrushChange,
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  className,
  ref,
  ...props
}: LineChartBaseProps) {
  const isArea = mode === "area";
  const baseGradientId = useId();
  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);
  const { computedSeries, visibleData, handleToggleSeries } = useSeriesToggle({
    series,
    data,
    xDomain,
  });

  const { normalized, pad, scaleX, scaleY, seriesPaths, gridTicks, minVal, maxVal } =
    useChartLayout(
      visibleData,
      width,
      height,
      customPadding,
      maxPoints,
      curve,
      computedSeries,
      color,
      xKey,
    );

  const interaction = useChartInteraction({
    normalized,
    scaleX,
    scaleY,
    color,
    interactive,
    series: computedSeries,
    tooltipLabel: tooltipValueLabel,
    pointLabelPrefix,
    formatValue: formatTickY,
  });
  const { tooltip } = interaction;

  const {
    activeHoverIndex,
    domainStart,
    brush,
    legendElement,
    legendPosition,
    svgInteractionProps,
    brushDescription,
    liveRegion,
    footer,
  } = useCartesianChrome({
    dataLength: data.length,
    normalized,
    computedSeries,
    color,
    defaultSeriesLabel: tooltipValueLabel ?? "Value",
    indicator: isArea ? "rect" : "line",
    legend,
    onToggleSeries: handleToggleSeries,
    setHoveredSeries,
    accessibleData,
    showDataTable,
    tableCaption: ariaLabel ?? (isArea ? "Area chart" : "Line chart"),
    syncId,
    interactive,
    interaction,
    width,
    height,
    pad,
    scaleForBrush: scaleX,
    xDomain,
    onBrushChange,
  });

  const stateNode = renderChartState({
    loading,
    error,
    empty: normalized.length === 0,
    width,
    height,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  // Keep tick labels from colliding on narrow viewports: roughly one tick per
  // 80 viewBox units, never fewer than two.
  const resolvedXTicks = Math.max(2, Math.min(xTicksCount, Math.floor(width / 80)));
  const sampledXIndices = getSampledIndices(normalized.length, resolvedXTicks);
  const linesX = sampledXIndices.map((i) => scaleX(i));
  const labelsX = sampledXIndices.map((i) => ({
    x: scaleX(i),
    text: formatTickX ? formatTickX(normalized[i]!.label!, i) : normalized[i]!.label!,
  }));

  const bottomY = height - pad.bottom;

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={className}
      legend={legendElement}
      legendPosition={legendPosition}
      tooltip={<ChartTooltip data={tooltip} />}
      liveRegion={liveRegion}
      footer={footer}
    >
      <svg
        {...props}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        className="shin-chart-svg"
        role="img"
        aria-label={ariaLabel ?? (isArea ? "Area chart" : "Line chart")}
        ref={ref}
        {...svgInteractionProps}
      >
        {brushDescription}

        {isArea && (
          <defs>
            {seriesPaths.map((sPath, idx) => {
              // Index-based id: series keys with spaces/specials would break url(#…).
              const gradId = `${baseGradientId}-s${idx}`;
              // Raw color string is required for gradient stops.
              const stopColor = resolveColor(sPath.color);
              return (
                <linearGradient key={gradId} id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={stopColor} stopOpacity={gradientOpacity} />
                  <stop offset="100%" stopColor={stopColor} stopOpacity={0.0} />
                </linearGradient>
              );
            })}
          </defs>
        )}

        {/* Reference bands (behind the grid and series) */}
        <ChartReferenceAreas
          areas={referenceAreas}
          scaleX={scaleX}
          scaleY={scaleY}
          pad={pad}
          width={width}
          height={height}
          indexOffset={domainStart}
          indexCount={normalized.length}
          minValue={minVal}
          maxValue={maxVal}
          formatValue={formatTickY}
        />

        <CartesianAxes
          width={width}
          height={height}
          pad={pad}
          scaleX={scaleX}
          scaleY={scaleY}
          ticksY={gridTicks}
          linesX={linesX}
          labelsX={labelsX}
          showGrid={showGrid}
          showLabels={showLabels}
          formatTickX={formatTickX}
          formatTickY={formatTickY}
          xAxisLabel={xAxisLabel}
          yAxisLabel={yAxisLabel}
          referenceLines={referenceLines}
          minValue={minVal}
          maxValue={maxVal}
        />

        {/* Shaded areas (area mode only) */}
        {isArea &&
          seriesPaths.map((sPath, idx) => {
            if (sPath.points.length === 0) return null;
            const firstPoint = sPath.points[0]!;
            const lastPoint = sPath.points[sPath.points.length - 1]!;
            // Round appended coordinates: raw floats bloat the path string.
            const areaPath = `${sPath.linePath} L ${lastPoint[0].toFixed(1)},${bottomY} L ${firstPoint[0].toFixed(1)},${bottomY} Z`;
            const gradId = `${baseGradientId}-s${idx}`;

            return (
              <path
                key={`area-${sPath.key}`}
                d={areaPath}
                fill={`url(#${gradId})`}
                className="shin-chart-area"
                data-dimmed={
                  hoveredSeries !== null && hoveredSeries !== sPath.key ? "true" : undefined
                }
              />
            );
          })}

        {/* Hover Crosshair (local hover or synced group index) */}
        {activeHoverIndex !== null && (
          <line
            x1={0}
            y1={pad.top}
            x2={0}
            y2={bottomY}
            data-x={scaleX(activeHoverIndex)}
            style={{ ["--shin-crosshair-x" as string]: `${scaleX(activeHoverIndex)}px` }}
            className="shin-chart-crosshair"
          />
        )}

        {/* Spline Paths & Point Dots (unified per-series group for cohesive hover/dimming) */}
        {seriesPaths.map((sPath) => {
          const hoveredPoint =
            activeHoverIndex !== null && sPath.points.length === normalized.length
              ? sPath.points[activeHoverIndex]
              : undefined;

          return (
            <g
              key={`series-${sPath.key}`}
              {...getColorProps(sPath.color)}
              className="shin-chart-series"
              data-dimmed={
                hoveredSeries !== null && hoveredSeries !== sPath.key ? "true" : undefined
              }
            >
              <path
                d={sPath.linePath}
                pathLength={1}
                strokeWidth={strokeWidth}
                className="shin-chart-line"
              />
              {showDots && normalized.length <= 60
                ? sPath.points.map(([px, py], pIdx) => {
                    const isHovered =
                      sPath.points.length === normalized.length && activeHoverIndex === pIdx;
                    return (
                      <circle
                        key={`dot-${sPath.key}-${pIdx}`}
                        cx={px}
                        cy={py}
                        r={3}
                        fill="var(--shin-surface)"
                        strokeWidth={1.5}
                        data-hovered={isHovered ? "true" : undefined}
                        className="shin-chart-dot"
                      />
                    );
                  })
                : hoveredPoint && (
                    <circle
                      cx={hoveredPoint[0]}
                      cy={hoveredPoint[1]}
                      r={3.5}
                      fill="var(--shin-surface)"
                      strokeWidth={2}
                      data-hovered="true"
                      className="shin-chart-dot"
                    />
                  )}
            </g>
          );
        })}

        {/* Brush selection overlay */}
        {brush.rect && (
          <rect
            x={brush.rect.x}
            y={brush.rect.y}
            width={brush.rect.width}
            height={brush.rect.height}
            className="shin-chart-brush"
          />
        )}

        {/* Keyboard brush cursor */}
        {brush.cursor !== null && (
          <line
            x1={scaleX(brush.cursor)}
            y1={pad.top}
            x2={scaleX(brush.cursor)}
            y2={bottomY}
            className="shin-chart-keyboard-cursor"
          />
        )}
      </svg>
    </ChartSurface>
  );
}

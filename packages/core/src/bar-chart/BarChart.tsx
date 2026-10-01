"use client";

import type { ShinColorProp } from "@punctul/tokens";
import { type ComponentProps, type Ref, useState } from "react";
import { CartesianAxes } from "../chart/CartesianAxes";
import { ChartGrid } from "../chart/ChartGrid";
import type { ChartLegendProps } from "../chart/ChartLegend";
import { type ChartReferenceArea, ChartReferenceAreas } from "../chart/ChartReferenceAreas";
import { type ChartReferenceLine, ChartReferenceLines } from "../chart/ChartReferenceLines";
import { renderChartState } from "../chart/ChartState";
import { ChartSurface } from "../chart/ChartSurface";
import { ChartTooltip } from "../chart/ChartTooltip";
import type {
  ChartDataPoint,
  ChartFitProps,
  ChartGridConfig,
  ChartPadding,
  ChartSeries,
  ChartStateProps,
} from "../chart/types";
import { useCartesianChrome } from "../chart/use-cartesian-chrome";
import { useChartInteraction } from "../chart/use-chart-interaction";
import { useSeriesToggle } from "../chart/use-series-toggle";
import { BarMarks } from "./BarMarks";
import { useBarChartLayout } from "./use-bar-chart-layout";

export interface BarChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Array of single-series data points, numbers, or multi-series record objects */
  data: readonly (number | ChartDataPoint | Record<string, unknown>)[];
  /** Multi-series definitions (optional) */
  series?: readonly ChartSeries[] | undefined;
  /** Property key in data records to use as X-axis category label */
  xKey?: string | undefined;
  /** Multi-series display mode (default: "grouped") */
  barMode?: "grouped" | "stacked" | undefined;
  /** SVG width in pixels (default: 400) */
  width?: number | undefined;
  /** SVG height in pixels (default: 220) */
  height?: number | undefined;
  /** Primary bar fill color token or CSS variable/color when series is not provided (default: "primary") */
  color?: ShinColorProp | undefined;
  /** Display horizontal or vertical bars (default: "vertical") */
  layout?: "vertical" | "horizontal" | undefined;
  /** Rounded corner radius on bars (default: 4) */
  barRadius?: number | undefined;
  /** Show horizontal grid lines or detailed grid config (default: true) */
  showGrid?: boolean | ChartGridConfig | undefined;
  /** Show category labels on axis (default: true) */
  showLabels?: boolean | undefined;
  /** Target maximum number of X-axis tick labels to show (default: 12) */
  xTicksCount?: number | undefined;
  /**
   * Maximum number of bars rendered. Larger datasets are evenly sampled so a
   * dense category axis cannot create tens of thousands of SVG nodes
   * (default: 500).
   */
  maxPoints?: number | undefined;
  /** Custom formatter for X-axis tick labels */
  formatTickX?: ((val: string | number, index: number) => string | number) | undefined;
  /** Custom formatter for Y-axis tick labels */
  formatTickY?: ((val: number) => string | number) | undefined;
  /** Show chart legend or detailed legend config (default: false, or auto when series is provided) */
  legend?: boolean | ChartLegendProps | undefined;
  /** Enable hover tracking and tooltip (default: true) */
  interactive?: boolean | undefined;
  /** Outer padding offsets */
  padding?: ChartPadding | undefined;
  /** Accessible label for the chart SVG */
  ariaLabel?: string | undefined;
  /** Horizontal reference/threshold lines on the value axis. */
  referenceLines?: readonly ChartReferenceLine[] | undefined;
  /** Shaded reference bands on the value or index axis. */
  referenceAreas?: readonly ChartReferenceArea[] | undefined;
  /** Controlled absolute source-index range (brush zoom). */
  xDomain?: readonly [number, number] | undefined;
  /** Called with the brushed absolute index range; a plain click clears it (null). */
  onBrushChange?: ((domain: [number, number] | null) => void) | undefined;
  /** Shares the hover highlight across charts with the same id. */
  syncId?: string | undefined;
  /** Additional container classes */
  className?: string | undefined;
  /** Draw the bars in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean | undefined;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean | undefined;
  /** Render the accessible data table visibly below the chart (default: false). */
  showDataTable?: boolean | undefined;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement> | undefined;
}

export function BarChart({
  data,
  series,
  xKey,
  barMode = "grouped",
  layout = "vertical",
  width = 400,
  height = 220,
  color = "primary",
  barRadius = 4,
  showGrid = true,
  showLabels = true,
  xTicksCount = 12,
  maxPoints = 500,
  formatTickX,
  formatTickY,
  legend = false,
  interactive = true,
  padding: customPadding,
  ariaLabel,
  loading = false,
  error,
  emptyContent,
  referenceLines = [],
  referenceAreas = [],
  xDomain,
  onBrushChange,
  syncId,
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  className,
  ref,
  ...props
}: BarChartProps) {
  const { computedSeries, visibleData, handleToggleSeries } = useSeriesToggle({
    series,
    data,
    xDomain,
  });
  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);

  const isHorizontal = layout === "horizontal";
  const {
    normalized,
    sourceIndices,
    stackBases,
    pad,
    hasSeries,
    activeSeries,
    maxVal,
    minVal,
    zero,
    scaleY,
    scaleX,
    valueScale,
    categoryStart,
    categoryCenter,
    slotSize,
    subGap,
    barThickness,
    groupOffset,
    gridTicks,
    gridLinesX,
    gridLabelsX,
    categoryLabels,
    chartWidth,
    chartHeight,
  } = useBarChartLayout({
    visibleData,
    xKey,
    customPadding,
    showLabels,
    width,
    height,
    computedSeries,
    barMode,
    xTicksCount,
    maxPoints,
    formatTickX,
    formatTickY,
    isHorizontal,
  });

  const interaction = useChartInteraction({
    normalized,
    scaleX,
    scaleY,
    color,
    interactive,
    series: computedSeries,
    orientation: isHorizontal ? "y" : "x",
    formatValue: formatTickY,
    showTotal: barMode === "stacked",
    getPoint: isHorizontal
      ? (index, value) => [valueScale(value), categoryCenter(index)]
      : undefined,
  });
  const { tooltip } = interaction;

  const sampled = normalized.length < visibleData.length;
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
    defaultSeriesLabel: "Value",
    indicator: "rect",
    legend,
    onToggleSeries: handleToggleSeries,
    setHoveredSeries,
    accessibleData,
    showDataTable,
    tableCaption: ariaLabel ?? "Bar chart",
    syncId,
    interactive,
    interaction,
    width,
    height,
    pad,
    scaleForBrush: isHorizontal ? scaleY : scaleX,
    orientation: isHorizontal ? "y" : "x",
    xDomain,
    onBrushChange,
    sampledSourceIndices: sampled ? sourceIndices : undefined,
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

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={className}
      orientation={isHorizontal ? "horizontal" : "vertical"}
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
        role="img"
        aria-label={ariaLabel ?? "Bar chart"}
        className="shin-chart-svg"
        ref={ref}
        {...svgInteractionProps}
      >
        {brushDescription}
        {/* Reference bands (behind the grid and bars) */}
        <ChartReferenceAreas
          areas={referenceAreas}
          scaleX={scaleX}
          scaleY={scaleY}
          pad={pad}
          width={width}
          height={height}
          indexAxis={isHorizontal ? "y" : "x"}
          indexOffset={domainStart}
          indexCount={normalized.length}
          indexBandSize={slotSize}
          minValue={minVal}
          maxValue={maxVal}
          formatValue={formatTickY}
        />

        {isHorizontal ? (
          (showGrid || showLabels) && (
            <ChartGrid
              width={width}
              height={height}
              pad={pad}
              scaleY={undefined}
              scaleX={valueScale}
              ticksY={[]}
              ticksX={gridTicks}
              linesX={gridLinesX}
              labelsX={showLabels ? gridLabelsX : undefined}
              horizontal={false}
              vertical={
                typeof showGrid === "object" ? (showGrid.vertical ?? true) : Boolean(showGrid)
              }
              strokeDasharray={typeof showGrid === "object" ? showGrid.strokeDasharray : undefined}
              stroke={typeof showGrid === "object" ? showGrid.stroke : undefined}
              showLabelsY={false}
              showLabelsX={showLabels}
              formatTickY={formatTickY}
              formatTickX={formatTickX}
            />
          )
        ) : (
          <CartesianAxes
            width={width}
            height={height}
            pad={pad}
            scaleX={scaleX}
            scaleY={scaleY}
            ticksY={gridTicks}
            linesX={gridLinesX}
            labelsX={gridLabelsX}
            showGrid={showGrid}
            showLabels={showLabels}
            formatTickX={formatTickX}
            formatTickY={formatTickY}
            referenceLines={[]}
            minValue={minVal}
            maxValue={maxVal}
          />
        )}

        {isHorizontal &&
          showLabels &&
          categoryLabels.map(({ index, text }) => (
            <text
              key={`category-label-${index}`}
              x={pad.left - 8}
              y={categoryCenter(index) + 4}
              textAnchor="end"
              fontSize={10}
              fill="var(--shin-fg-muted)"
              className="shin-chart-grid-text"
            >
              {text}
            </text>
          ))}

        {/* Reference / threshold lines */}
        {isHorizontal ? (
          <g className="shin-chart-reference-lines">
            {referenceLines
              .filter((line) => line.value >= minVal && line.value <= maxVal)
              .map((line, index) => {
                const x = valueScale(line.value);
                const label = line.label ?? String(formatTickY?.(line.value) ?? line.value);
                return (
                  <g key={`${line.value}-${index}`} className="shin-chart-reference-line">
                    <line
                      x1={x}
                      x2={x}
                      y1={pad.top}
                      y2={height - pad.bottom}
                      stroke={line.stroke ?? "var(--shin-danger)"}
                      strokeDasharray={line.strokeDasharray ?? "4 4"}
                      strokeWidth={1}
                    />
                    <text x={x + 4} y={pad.top + 12} className="shin-chart-reference-label">
                      {label}
                    </text>
                  </g>
                );
              })}
          </g>
        ) : (
          <ChartReferenceLines
            lines={referenceLines}
            scaleY={scaleY}
            pad={pad}
            width={width}
            formatValue={formatTickY}
            minValue={minVal}
            maxValue={maxVal}
          />
        )}

        {/* Active category guide */}
        {activeHoverIndex !== null &&
          (isHorizontal ? (
            <rect
              x={pad.left}
              y={categoryStart(activeHoverIndex)}
              width={chartWidth}
              height={slotSize}
              rx={barRadius}
              className="shin-bar-chart-cursor"
            />
          ) : (
            <rect
              x={categoryStart(activeHoverIndex)}
              y={pad.top}
              width={slotSize}
              height={chartHeight}
              rx={barRadius}
              className="shin-bar-chart-cursor"
            />
          ))}

        {/* Bars are memoized separately from hover state; CSS :has() dims
                the non-hovered marks without reconciling the whole tree. */}
        <BarMarks
          hasSeries={hasSeries}
          activeSeries={activeSeries}
          normalized={normalized}
          barMode={barMode}
          isHorizontal={isHorizontal}
          categoryStart={categoryStart}
          valueScale={valueScale}
          zero={zero}
          slotSize={slotSize}
          barThickness={barThickness}
          barRadius={barRadius}
          subGap={subGap}
          groupOffset={groupOffset}
          stackBases={stackBases}
          color={color}
          hoveredSeries={hoveredSeries}
        />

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
        {brush.cursor !== null &&
          (isHorizontal ? (
            <line
              x1={pad.left}
              y1={categoryCenter(brush.cursor)}
              x2={width - pad.right}
              y2={categoryCenter(brush.cursor)}
              className="shin-chart-keyboard-cursor"
            />
          ) : (
            <line
              x1={scaleX(brush.cursor)}
              y1={pad.top}
              x2={scaleX(brush.cursor)}
              y2={height - pad.bottom}
              className="shin-chart-keyboard-cursor"
            />
          ))}
      </svg>
    </ChartSurface>
  );
}

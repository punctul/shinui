"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import {
  type ComponentProps,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useChartPointerInteraction } from "../chart/hooks/use-chart-pointer-interaction";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartGrid } from "../chart/parts/ChartGrid";
import { ChartLegend, type ChartLegendProps } from "../chart/parts/ChartLegend";
import { ChartSeriesPatternDefs, chartSeriesHatchUrl } from "../chart/parts/ChartPattern";
import { renderChartState } from "../chart/parts/ChartState";
import { ChartSurface } from "../chart/parts/ChartSurface";
import { ChartTooltip } from "../chart/parts/ChartTooltip";
import type {
  ChartFitProps,
  ChartGridConfig,
  ChartPadding,
  ChartPattern,
  ChartStateProps,
  ChartTooltipData,
} from "../chart/types";
import { formatDefaultTick, toFiniteNumber } from "../chart/utils/chart-utils";
import { ScatterMarks } from "./ScatterMarks";
import {
  resolveBubbleRadius,
  type ScatterBubbleScale,
  type ScatterMarkerShape,
  type ScatterPoint,
  type ScatterSeries,
  useScatterChartLayout,
} from "./use-scatter-chart-layout";

export type { ScatterBubbleScale, ScatterMarkerShape, ScatterPoint, ScatterSeries };

const TABLE_COLUMNS_XY = ["X", "Y"] as const;
const TABLE_COLUMNS_XYZ = ["X", "Y", "Size"] as const;

export interface ScatterChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Array of 2D or 3D (bubble) data points */
  data: readonly ScatterPoint[];
  /** Optional series definitions used for per-point colors and the legend. */
  series?: readonly ScatterSeries[] | undefined;
  /** SVG width in pixels (default: 480) */
  width?: number;
  /** SVG height in pixels (default: 260) */
  height?: number;
  /** Primary bubble color token or CSS variable/color (default: "primary") */
  color?: ShinColorProp;
  /** Default marker shape for points without a series shape (default: "circle") */
  shape?: ScatterMarkerShape;
  /** Default CVD hatch overlay for points without a series pattern (1-4) */
  pattern?: ChartPattern | undefined;
  /** Base point radius in pixels (default: 4) */
  pointRadius?: number;
  /** Maximum point radius when z dimension is provided (default: 18) */
  maxBubbleRadius?: number;
  /** Bubble magnitude encoding: area (default) or radius. */
  bubbleScale?: ScatterBubbleScale;
  /** Additional hover hit-area around each bubble in pixels (default: 6). */
  hitPadding?: number;
  /** Show horizontal and vertical grid lines or detailed grid config (default: true) */
  showGrid?: boolean | ChartGridConfig;
  /** Show X-axis tick labels (default: true). */
  showLabelsX?: boolean;
  /** Show Y-axis tick labels (default: true). */
  showLabelsY?: boolean;
  /** Custom formatter for X-axis tick labels. */
  formatTickX?: ((value: number, index: number) => string | number) | undefined;
  /** Custom formatter for Y-axis tick labels. */
  formatTickY?: ((value: number) => string | number) | undefined;
  /** Value formatter for tooltips (X, Y, Z), the bubble-size legend, and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** X-axis title rendered under the ticks. */
  xLabel?: string;
  /** Y-axis title rendered beside the ticks. */
  yLabel?: string;
  /** Legend visibility/config; defaults to hidden. */
  legend?: boolean | ChartLegendProps;
  /** Default legend placement when `legend` is a boolean. */
  legendPosition?: "top" | "bottom" | "left" | "right";
  /** Bubble size scale legend (only meaningful when data has z values). */
  sizeLegend?: boolean;
  /** Title and accessible name of the size legend (default: "Bubble size"). */
  sizeLegendLabel?: string | undefined;
  /** Maximum rendered points before evenly-spaced sampling (default: 500). */
  maxPoints?: number;
  /** Enable hover tracking and tooltip (default: true) */
  interactive?: boolean;
  /** Outer padding offsets */
  padding?: ChartPadding;
  /** Accessible label */
  ariaLabel?: string;
  /** Custom label for the tooltip X value (default: "X"). */
  tooltipXLabel?: string;
  /** Custom label for the tooltip Y value (default: "Y"). */
  tooltipYLabel?: string;
  /** Custom label for the tooltip Z value (default: "Z (Size)"). */
  tooltipZLabel?: string;
  /** Custom prefix for point titles when a label is absent (default: "Point"). */
  pointLabelPrefix?: string;
  /** Animate points popping in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function ScatterChart({
  data,
  series,
  width = 480,
  height = 260,
  color = "primary",
  shape = "circle",
  pattern,
  pointRadius = 4,
  maxBubbleRadius = 18,
  bubbleScale = "area",
  hitPadding = 6,
  showGrid = true,
  showLabelsX = true,
  showLabelsY = true,
  formatTickX,
  formatTickY,
  formatValue,
  xLabel,
  yLabel,
  legend = false,
  legendPosition: legendPositionProp = "top",
  sizeLegend = false,
  sizeLegendLabel,
  maxPoints = 500,
  interactive = true,
  padding: customPadding,
  ariaLabel,
  loading = false,
  error,
  emptyContent,
  tooltipXLabel = "X",
  tooltipYLabel = "Y",
  tooltipZLabel = "Z (Size)",
  pointLabelPrefix = "Point",
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  className,
  ref,
  ...props
}: ScatterChartProps) {
  const [tooltip, setTooltip] = useState<ChartTooltipData | null>(null);
  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mergedRef = useMergedRefs(ref, svgRef);
  const hatchId = useId();

  const {
    pad,
    scaleX,
    scaleY,
    gridTicksX,
    gridTicksY,
    minZ,
    maxZ,
    hasZ,
    resolvedSeries,
    seriesColorMap,
    seriesIndexMap,
    seriesShapeMap,
    seriesPatternMap,
    plotData,
    projected,
    radii,
    tableRows,
  } = useScatterChartLayout({
    data,
    series,
    width,
    height,
    customPadding,
    maxPoints,
    pointRadius,
    maxBubbleRadius,
    bubbleScale,
    accessibleData,
    formatValue,
  });

  const handleHoverIndexChange = useCallback(
    (index: number | null) => {
      if (index === null || !plotData[index]) {
        setTooltip(null);
        return;
      }

      const d = plotData[index]!;
      const x = toFiniteNumber(d.x);
      const y = toFiniteNumber(d.y);
      const z = d.z === undefined ? undefined : toFiniteNumber(d.z);
      const seriesEntry = d.series
        ? resolvedSeries.find((entry) => entry.key === d.series)
        : undefined;
      const pointColor = d.color ?? (d.series ? seriesColorMap.get(d.series) : undefined) ?? color;
      const pointShape = d.shape ?? (d.series ? seriesShapeMap.get(d.series) : undefined) ?? shape;
      const pointPattern = d.series ? (seriesPatternMap.get(d.series) ?? pattern) : pattern;
      const format = (value: number) => (formatValue ? formatValue(value) : value);

      setTooltip({
        x: scaleX(x),
        y: scaleY(y),
        title: d.label ?? `${pointLabelPrefix} (${format(x)}, ${format(y)})`,
        items: [
          ...(d.series !== undefined || resolvedSeries.length > 0
            ? [
                {
                  label: "Series",
                  value: seriesEntry?.label ?? d.series ?? "Default",
                  color: pointColor,
                  pattern: pointPattern,
                  shape: pointShape,
                },
              ]
            : []),
          { label: tooltipXLabel, value: format(x) },
          { label: tooltipYLabel, value: format(y) },
          ...(z !== undefined ? [{ label: tooltipZLabel, value: format(z) }] : []),
        ],
      });
    },
    [
      plotData,
      scaleX,
      scaleY,
      formatValue,
      pointLabelPrefix,
      tooltipXLabel,
      tooltipYLabel,
      tooltipZLabel,
      resolvedSeries,
      seriesColorMap,
      seriesShapeMap,
      seriesPatternMap,
      color,
      shape,
      pattern,
    ],
  );

  const findClosestIndex = useCallback(
    (mouseX: number, mouseY: number): number | null => {
      let closestIdx = -1;
      let closestDistSq = Infinity;

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i]!;
        const distSq = (p.px - mouseX) ** 2 + (p.py - mouseY) ** 2;
        const threshold = (radii[i] ?? pointRadius) + hitPadding;

        if (distSq <= threshold * threshold && distSq < closestDistSq) {
          closestDistSq = distSq;
          closestIdx = i;
        }
      }

      return closestIdx !== -1 ? closestIdx : null;
    },
    [projected, radii, pointRadius, hitPadding],
  );

  const pointer = useChartPointerInteraction({
    interactive,
    count: plotData.length,
    svgRef,
    isActive: tooltip !== null,
    fallbackSyncWithoutRaf: true,
    resolveIndex: findClosestIndex,
    onHoverIndexChange: handleHoverIndexChange,
  });
  const { hoverIndexRef } = pointer;

  // Recompute the hovered point's tooltip when data/props change under the cursor.
  useEffect(() => {
    const index = hoverIndexRef.current;
    if (index !== null) handleHoverIndexChange(index);
  }, [handleHoverIndexChange, hoverIndexRef]);

  const accessibleLabel = ariaLabel ?? ["Scatter plot", xLabel, yLabel].filter(Boolean).join(" · ");

  const stateNode = renderChartState({
    loading,
    error,
    empty: data.length === 0,
    width,
    height,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const legendConfig = typeof legend === "object" ? legend : undefined;
  const legendVisible = Boolean(legend);
  const legendPosition = legendConfig?.position ?? legendPositionProp;
  const legendItems =
    resolvedSeries.length > 0
      ? resolvedSeries.map((entry) => ({
          key: entry.key,
          label: entry.label,
          color: entry.color,
          pattern: entry.pattern,
          shape: entry.shape,
        }))
      : [{ key: "points", label: "Points", color, pattern, shape }];

  const defaultPatternIndex = resolvedSeries.length;
  const patternEntries = [
    ...resolvedSeries.map((entry) => ({ color: entry.color, pattern: entry.pattern ?? pattern })),
    { color, pattern },
  ];
  const defaultPatternUrl =
    pattern === undefined ? undefined : chartSeriesHatchUrl(hatchId, defaultPatternIndex, pattern);

  const legendElement = legendVisible ? (
    <ChartLegend
      items={legendItems}
      indicator="dot"
      position={legendPosition}
      align={legendConfig?.align ?? "end"}
      onHoverSeries={resolvedSeries.length > 1 ? setHoveredSeries : undefined}
      {...legendConfig}
    />
  ) : null;

  const sizeValues = hasZ ? Array.from(new Set([minZ, minZ + (maxZ - minZ) / 2, maxZ])) : [];
  const sizeLegendElement =
    sizeLegend && sizeValues.length > 0 ? (
      <ul
        className="shin-scatter-chart-size-legend"
        aria-label={sizeLegendLabel ?? "Bubble size legend"}
      >
        <li className="shin-scatter-chart-size-legend-title">{sizeLegendLabel ?? "Bubble size"}</li>
        {sizeValues.map((value) => {
          const radius = resolveBubbleRadius(
            value,
            maxZ,
            pointRadius,
            maxBubbleRadius,
            bubbleScale,
          );
          const label = formatValue
            ? formatValue(value)
            : formatTickY
              ? formatTickY(value)
              : formatDefaultTick(value);
          return (
            <li key={`size-${value}`} className="shin-scatter-chart-size-legend-item">
              <span
                aria-hidden="true"
                className="shin-scatter-chart-size-legend-dot"
                {...getColorProps(color, { width: radius * 2, height: radius * 2 })}
              />
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    ) : null;

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={className}
      legend={legendElement}
      legendPosition={legendPosition}
      tooltip={<ChartTooltip data={tooltip} />}
      footer={
        <>
          {sizeLegendElement}
          {accessibleData && (
            <ChartDataTable
              visible={showDataTable}
              columns={hasZ ? TABLE_COLUMNS_XYZ : TABLE_COLUMNS_XY}
              rows={tableRows}
              totalRows={data.length}
              caption={accessibleLabel}
            />
          )}
        </>
      }
    >
      <svg
        {...props}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-roledescription="scatter chart"
        aria-label={accessibleLabel}
        tabIndex={interactive ? 0 : undefined}
        aria-keyshortcuts={interactive ? "ArrowLeft ArrowRight Home End Escape" : undefined}
        className="shin-chart-svg"
        ref={mergedRef}
        onBlur={pointer.handleMouseLeave}
        {...pointer.svgProps}
      >
        <defs>
          <ChartSeriesPatternDefs idPrefix={hatchId} series={patternEntries} />
        </defs>

        {/* Coordinate Grid */}
        {showGrid && (
          <ChartGrid
            width={width}
            height={height}
            pad={pad}
            scaleY={scaleY}
            scaleX={scaleX}
            ticksY={gridTicksY}
            ticksX={gridTicksX}
            horizontal={typeof showGrid === "object" ? (showGrid.horizontal ?? true) : true}
            vertical={typeof showGrid === "object" ? (showGrid.vertical ?? true) : true}
            strokeDasharray={typeof showGrid === "object" ? showGrid.strokeDasharray : undefined}
            stroke={typeof showGrid === "object" ? showGrid.stroke : undefined}
            showLabelsX={showLabelsX}
            showLabelsY={showLabelsY}
            formatTickX={
              formatTickX ? (value, index) => formatTickX(toFiniteNumber(value), index) : undefined
            }
            formatTickY={formatTickY}
          />
        )}

        {xLabel && (
          <text
            x={(pad.left + width - pad.right) / 2}
            y={height - 2}
            textAnchor="middle"
            className="shin-scatter-chart-axis-label"
          >
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text
            x={12}
            y={(pad.top + height - pad.bottom) / 2}
            textAnchor="middle"
            transform={`rotate(-90 12 ${(pad.top + height - pad.bottom) / 2})`}
            className="shin-scatter-chart-axis-label"
          >
            {yLabel}
          </text>
        )}

        <ScatterMarks
          points={plotData}
          projected={projected}
          radii={radii}
          pointRadius={pointRadius}
          seriesColorMap={seriesColorMap}
          seriesIndexMap={seriesIndexMap}
          seriesShapeMap={seriesShapeMap}
          seriesPatternMap={seriesPatternMap}
          hatchId={hatchId}
          defaultShape={shape}
          defaultPattern={pattern}
          defaultPatternUrl={defaultPatternUrl}
          color={color}
          hoveredSeries={hoveredSeries}
        />
      </svg>
    </ChartSurface>
  );
}

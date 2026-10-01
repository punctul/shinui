"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { clamp, getLinearScale } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import { type ComponentProps, type Ref, useCallback, useMemo, useRef, useState } from "react";
import { ChartDataTable } from "../chart/ChartDataTable";
import { renderChartState } from "../chart/ChartState";
import { ChartSurface } from "../chart/ChartSurface";
import { ChartTooltip } from "../chart/ChartTooltip";
import { clampChartPadding, formatDefaultTick, toFiniteNumber } from "../chart/chart-utils";
import type {
  ChartFitProps,
  ChartPadding,
  ChartStateProps,
  ChartTooltipData,
} from "../chart/types";
import { useChartPointerInteraction } from "../chart/use-chart-pointer-interaction";
import { CandleMarks } from "./CandleMarks";

export interface CandlestickDataPoint {
  label: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface CandlestickChartProps
  extends ComponentProps<"svg">,
    ChartFitProps,
    ChartStateProps {
  /** Array of OHLC candlestick period data points */
  data: readonly CandlestickDataPoint[];
  /** SVG width in pixels (default: 480) */
  width?: number;
  /** SVG height in pixels (default: 240) */
  height?: number;
  /** Color for bullish candle (close >= open) (default: "success") */
  bullishColor?: ShinColorProp;
  /** Color for bearish candle (close < open) (default: "danger") */
  bearishColor?: ShinColorProp;
  /** Show horizontal grid lines (default: true) */
  showGrid?: boolean;
  /** Enable hover tracking and tooltip (default: true) */
  interactive?: boolean;
  /** Outer padding offsets */
  padding?: ChartPadding;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate candles growing in on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function CandlestickChart({
  data,
  width = 480,
  height = 240,
  bullishColor = "success",
  bearishColor = "danger",
  showGrid = true,
  interactive = true,
  padding: customPadding,
  ariaLabel,
  loading = false,
  error,
  emptyContent,
  animate = true,
  accessibleData = true,
  fullWidth = false,
  className,
  ref,
  ...props
}: CandlestickChartProps) {
  const [tooltip, setTooltip] = useState<ChartTooltipData | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mergedRef = useMergedRefs(ref, svgRef);

  const { pad, scaleY, candleWidth, candleGap, getCenterX, gridTicksY } = useMemo(() => {
    const pad = clampChartPadding(
      {
        top: customPadding?.top ?? 20,
        right: customPadding?.right ?? 24,
        bottom: customPadding?.bottom ?? 32,
        left: customPadding?.left ?? 44,
      },
      width,
      height,
    );

    const chartWidth = Math.max(0, width - pad.left - pad.right);

    let minVal = Infinity;
    let maxVal = -Infinity;

    for (const d of data) {
      const low = toFiniteNumber(d.low);
      const high = toFiniteNumber(d.high);
      if (low < minVal) minVal = low;
      if (high > maxVal) maxVal = high;
    }

    if (!Number.isFinite(minVal)) minVal = 0;
    if (!Number.isFinite(maxVal)) maxVal = 1;

    if (maxVal <= minVal) maxVal = minVal + 1;

    const scaleY = getLinearScale([minVal, maxVal], [height - pad.bottom, pad.top]);

    const candleCount = data.length;
    const step = candleCount > 0 ? chartWidth / candleCount : 0;
    const candleWidth = candleCount > 0 ? Math.max(1, step * 0.7) : 0;
    const candleGap = candleCount > 0 ? Math.max(0, step - candleWidth) : 0;

    const getCenterX = (i: number) => pad.left + i * step + step / 2;
    const gridTicksY = [minVal, (minVal + maxVal) / 2, maxVal];

    return { pad, scaleY, candleWidth, candleGap, getCenterX, gridTicksY };
  }, [data, customPadding, width, height]);

  const handleHoverIndexChange = useCallback(
    (index: number | null) => {
      if (index === null || !data[index]) {
        setTooltip(null);
        return;
      }

      const d = data[index]!;
      const cx = getCenterX(index);
      const open = toFiniteNumber(d.open);
      const close = toFiniteNumber(d.close);
      const high = toFiniteNumber(d.high);
      const low = toFiniteNumber(d.low);
      const isBull = close >= open;
      const changePct = open !== 0 ? (((close - open) / Math.abs(open)) * 100).toFixed(2) : "0.00";

      setTooltip({
        x: cx,
        y: scaleY(high),
        title: String(d.label),
        items: [
          { label: "Open", value: open },
          { label: "High", value: high },
          { label: "Low", value: low },
          {
            label: "Close",
            value: `${close} (${Number(changePct) >= 0 ? "+" : ""}${changePct}%)`,
            color: isBull ? bullishColor : bearishColor,
          },
        ],
      });
    },
    [data, getCenterX, scaleY, bullishColor, bearishColor],
  );

  const findClosestIndex = useCallback(
    (mouseX: number): number | null => {
      const stride = candleWidth + candleGap;
      if (stride <= 0 || data.length === 0) return null;

      const raw = (mouseX - pad.left - stride / 2) / stride;
      const idx = clamp(Math.round(raw), 0, data.length - 1);
      const dist = Math.abs(getCenterX(idx) - mouseX);

      return dist < stride ? idx : null;
    },
    [candleWidth, candleGap, data.length, pad.left, getCenterX],
  );

  const pointer = useChartPointerInteraction({
    interactive,
    count: data.length,
    svgRef,
    isActive: tooltip !== null,
    fallbackSyncWithoutRaf: true,
    resolveIndex: findClosestIndex,
    onHoverIndexChange: handleHoverIndexChange,
  });

  const tableRows = useMemo(
    () =>
      accessibleData
        ? data.map((point) => [
            point.label,
            toFiniteNumber(point.open),
            toFiniteNumber(point.high),
            toFiniteNumber(point.low),
            toFiniteNumber(point.close),
          ])
        : [],
    [accessibleData, data],
  );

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

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={className}
      tooltip={<ChartTooltip data={tooltip} />}
      footer={
        accessibleData ? (
          <ChartDataTable
            columns={["Period", "Open", "High", "Low", "Close"]}
            rows={tableRows}
            totalRows={data.length}
            caption={ariaLabel ?? "Candlestick chart"}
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
        aria-label={ariaLabel ?? "Candlestick chart"}
        tabIndex={interactive ? 0 : undefined}
        aria-keyshortcuts={interactive ? "ArrowLeft ArrowRight Home End Escape" : undefined}
        className="shin-chart-svg"
        ref={mergedRef}
        onMouseEnter={pointer.handleMouseEnter}
        onMouseMove={pointer.handleMouseMove}
        onMouseLeave={pointer.handleMouseLeave}
        onBlur={pointer.handleMouseLeave}
        onPointerDown={pointer.handlePointerDown}
        onPointerMove={pointer.handlePointerMove}
        onPointerUp={pointer.handlePointerUp}
        onPointerCancel={pointer.handlePointerCancel}
        onPointerLeave={pointer.handlePointerLeave}
        onKeyDown={pointer.handleKeyDown}
      >
        {showGrid &&
          gridTicksY.map((tick) => {
            const y = scaleY(tick);
            return (
              <g key={`grid-tick-${tick}`}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="var(--shin-border)"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--shin-fg-muted)"
                >
                  {formatDefaultTick(tick)}
                </text>
              </g>
            );
          })}

        <CandleMarks
          data={data}
          getCenterX={getCenterX}
          candleWidth={candleWidth}
          scaleY={scaleY}
          bullishColor={bullishColor}
          bearishColor={bearishColor}
        />
      </svg>
    </ChartSurface>
  );
}

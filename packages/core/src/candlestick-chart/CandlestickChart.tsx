"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { clamp, getLinearScale } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import {
  type ComponentProps,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ChartDataTable } from "../chart/ChartDataTable";
import { ChartGrid } from "../chart/ChartGrid";
import { renderChartState } from "../chart/ChartState";
import { ChartSurface } from "../chart/ChartSurface";
import { ChartTooltip } from "../chart/ChartTooltip";
import { clampChartPadding, getSampledIndices, toFiniteNumber } from "../chart/chart-utils";
import type {
  ChartFitProps,
  ChartPadding,
  ChartStateProps,
  ChartTooltipData,
} from "../chart/types";
import { useChartPointerInteraction } from "../chart/use-chart-pointer-interaction";
import { CandleMarks } from "./CandleMarks";

const TABLE_COLUMNS = ["Period", "Open", "High", "Low", "Close"] as const;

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
  /** Maximum candles rendered; larger datasets are evenly sampled (default: 500) */
  maxPoints?: number | undefined;
  /** Value formatter for tooltip OHLC values and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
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
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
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
  maxPoints = 500,
  formatValue,
  interactive = true,
  padding: customPadding,
  ariaLabel,
  loading = false,
  error,
  emptyContent,
  animate = true,
  accessibleData = true,
  showDataTable = false,
  fullWidth = false,
  className,
  ref,
  ...props
}: CandlestickChartProps) {
  const [tooltip, setTooltip] = useState<ChartTooltipData | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mergedRef = useMergedRefs(ref, svgRef);

  const chartData = useMemo(() => {
    const sourceIndices = getSampledIndices(data.length, Math.max(2, maxPoints));
    return sourceIndices.length === data.length ? data : sourceIndices.map((index) => data[index]!);
  }, [data, maxPoints]);

  const { pad, scaleY, step, candleWidth, getCenterX, gridTicksY } = useMemo(() => {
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

    for (const d of chartData) {
      const open = toFiniteNumber(d.open);
      const close = toFiniteNumber(d.close);
      const low = toFiniteNumber(d.low);
      const high = toFiniteNumber(d.high);
      const rowMin = Math.min(open, close, low, high);
      const rowMax = Math.max(open, close, low, high);
      if (rowMin < minVal) minVal = rowMin;
      if (rowMax > maxVal) maxVal = rowMax;
    }

    if (!Number.isFinite(minVal)) minVal = 0;
    if (!Number.isFinite(maxVal)) maxVal = 1;

    if (maxVal <= minVal) maxVal = minVal + 1;

    const scaleY = getLinearScale([minVal, maxVal], [height - pad.bottom, pad.top]);

    const candleCount = chartData.length;
    const step = candleCount > 0 ? chartWidth / candleCount : 0;
    const candleWidth = candleCount > 0 ? Math.max(1, step * 0.7) : 0;
    const candleGap = candleCount > 0 ? Math.max(0, step - candleWidth) : 0;

    const getCenterX = (i: number) => pad.left + i * step + step / 2;
    const gridTicksY = [minVal, (minVal + maxVal) / 2, maxVal];

    return { pad, scaleY, step, candleWidth, candleGap, getCenterX, gridTicksY };
  }, [chartData, customPadding, width, height]);

  const handleHoverIndexChange = useCallback(
    (index: number | null) => {
      if (index === null || !chartData[index]) {
        setTooltip(null);
        return;
      }

      const d = chartData[index]!;
      const cx = getCenterX(index);
      const open = toFiniteNumber(d.open);
      const close = toFiniteNumber(d.close);
      const high = toFiniteNumber(d.high);
      const low = toFiniteNumber(d.low);
      const isBull = close >= open;
      const changePct = open !== 0 ? (((close - open) / Math.abs(open)) * 100).toFixed(2) : "0.00";
      const format = (value: number) => (formatValue ? formatValue(value) : value);

      setTooltip({
        x: cx,
        y: scaleY(high),
        title: String(d.label),
        items: [
          { label: "Open", value: format(open) },
          { label: "High", value: format(high) },
          { label: "Low", value: format(low) },
          {
            label: "Close",
            value: `${format(close)} (${Number(changePct) >= 0 ? "+" : ""}${changePct}%)`,
            color: isBull ? bullishColor : bearishColor,
          },
        ],
      });
    },
    [chartData, getCenterX, scaleY, formatValue, bullishColor, bearishColor],
  );

  const findClosestIndex = useCallback(
    (mouseX: number): number | null => {
      if (step <= 0 || chartData.length === 0) return null;

      const raw = (mouseX - pad.left - step / 2) / step;
      const idx = clamp(Math.round(raw), 0, chartData.length - 1);
      const dist = Math.abs(getCenterX(idx) - mouseX);

      return dist < Math.max(step, candleWidth) ? idx : null;
    },
    [step, candleWidth, chartData.length, pad.left, getCenterX],
  );

  const pointer = useChartPointerInteraction({
    interactive,
    count: chartData.length,
    svgRef,
    isActive: tooltip !== null,
    fallbackSyncWithoutRaf: true,
    resolveIndex: findClosestIndex,
    onHoverIndexChange: handleHoverIndexChange,
  });
  const { hoverIndexRef } = pointer;

  // Recompute the hovered candle's tooltip when data/props change under the cursor.
  useEffect(() => {
    const index = hoverIndexRef.current;
    if (index !== null) handleHoverIndexChange(index);
  }, [handleHoverIndexChange, hoverIndexRef]);

  const tableRows = useMemo(() => {
    if (!accessibleData) return [];
    const format = (value: number) => (formatValue ? formatValue(value) : value);
    return chartData.map((point) => [
      point.label,
      format(toFiniteNumber(point.open)),
      format(toFiniteNumber(point.high)),
      format(toFiniteNumber(point.low)),
      format(toFiniteNumber(point.close)),
    ]);
  }, [accessibleData, chartData, formatValue]);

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
            visible={showDataTable}
            columns={TABLE_COLUMNS}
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
        onBlur={pointer.handleMouseLeave}
        {...pointer.svgProps}
      >
        {showGrid && (
          <ChartGrid width={width} height={height} pad={pad} scaleY={scaleY} ticksY={gridTicksY} />
        )}

        <CandleMarks
          data={chartData}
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

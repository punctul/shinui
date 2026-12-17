import { getLinearScale, getWaterfallSeries } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { ChartDataTable } from "../chart/ChartDataTable";
import { renderChartState } from "../chart/ChartState";
import { formatDefaultTick, truncateSvgLabel } from "../chart/chart-utils";
import type { WaterfallChartProps } from "./types";

/**
 * Static waterfall chart: signed deltas are accumulated by
 * `getWaterfallSeries` into absolute start/end positions, then drawn as
 * floating bars with connectors between consecutive steps.
 */
export function WaterfallChart({
  data,
  width = 480,
  height = 240,
  increaseColor = "success",
  decreaseColor = "danger",
  showGrid = true,
  showLabels = true,
  formatValue = (value) => value.toLocaleString("en-US"),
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
}: WaterfallChartProps) {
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

  const steps = getWaterfallSeries(data.map((item) => ({ value: item.value }))).map(
    (step, index) => ({ ...step, label: data[index]?.label ?? "" }),
  );

  // Loop instead of spreading `values` into Math.min/max: a long step list can
  // exceed the engine's argument limit and throw a RangeError.
  let rawMin = 0;
  let rawMax = 0;
  for (const step of steps) {
    rawMin = Math.min(rawMin, step.start, step.end);
    rawMax = Math.max(rawMax, step.start, step.end);
  }
  const flatPad = rawMin === rawMax ? 1 : 0;
  const domainMin = rawMin - flatPad;
  const domainMax = rawMax + flatPad;

  const padTop = 16;
  const padBottom = showLabels ? 34 : 14;
  const padLeft = 44;
  const padRight = 12;
  const plotTop = padTop;
  const plotBottom = height - padBottom;
  const plotWidth = Math.max(0, width - padLeft - padRight);
  const slot = plotWidth / steps.length;
  const barWidth = Math.max(1, Math.min(36, slot * 0.55));
  const barX = (index: number) => padLeft + slot * index + (slot - barWidth) / 2;

  const scaleY = getLinearScale([domainMin, domainMax], [plotBottom, plotTop]);
  const ticks = Array.from(
    { length: 5 },
    (_, index) => domainMin + ((domainMax - domainMin) * index) / 4,
  );

  const formatSigned = (value: number) => `${value >= 0 ? "+" : ""}${formatValue(value)}`;

  return (
    <div
      className={cn("shin-chart-container", "shin-waterfall-chart-container", className)}
      style={fullWidth ? undefined : { maxWidth: width }}
      data-animate={animate ? "true" : undefined}
      data-fit={fullWidth ? "full" : undefined}
    >
      <svg
        {...props}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={ariaLabel ?? "Waterfall chart"}
        className="shin-chart-svg"
        ref={ref}
      >
        {ticks.map((tick, index) => {
          const y = scaleY(tick);
          return (
            <g key={`waterfall-tick-${index}`}>
              {showGrid && (
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  className="shin-waterfall-chart-grid-line"
                />
              )}
              <text
                x={padLeft - 8}
                y={y + 3}
                textAnchor="end"
                className="shin-waterfall-chart-tick"
              >
                {formatDefaultTick(tick)}
              </text>
            </g>
          );
        })}

        {steps.slice(0, -1).map((step, index) => {
          const y = scaleY(step.end);
          return (
            <line
              key={`waterfall-connector-${index}`}
              x1={barX(index) + barWidth}
              x2={barX(index + 1)}
              y1={y}
              y2={y}
              className="shin-waterfall-chart-connector"
            />
          );
        })}

        {steps.map((step, index) => {
          const isIncrease = step.delta >= 0;
          const startY = scaleY(step.start);
          const endY = scaleY(step.end);
          const barHeight = Math.abs(endY - startY);

          return (
            <g
              key={`waterfall-step-${step.label}-${index}`}
              className="shin-chart-series"
              {...getColorProps(isIncrease ? increaseColor : decreaseColor)}
            >
              <rect
                x={barX(index)}
                y={Math.min(startY, endY)}
                width={barWidth}
                height={barHeight}
                rx={Math.min(3, barWidth / 2, barHeight / 2)}
                data-direction={isIncrease ? "increase" : "decrease"}
                className="shin-waterfall-chart-bar"
              >
                <title>
                  {`${step.label}: ${formatSigned(step.delta)} (cumulative ${formatValue(step.end)})`}
                </title>
              </rect>
            </g>
          );
        })}

        {showLabels &&
          steps.map((step, index) => (
            <text
              key={`waterfall-label-${index}`}
              x={padLeft + slot * (index + 0.5)}
              y={height - padBottom + 18}
              textAnchor="middle"
              className="shin-waterfall-chart-label"
            >
              {truncateSvgLabel(step.label, slot - 4)}
            </text>
          ))}
      </svg>

      {accessibleData && (
        <ChartDataTable
          columns={["Step", "Change", "Cumulative"]}
          rows={steps.map((step) => [step.label, formatSigned(step.delta), formatValue(step.end)])}
          caption={ariaLabel ?? "Waterfall chart"}
          visible={showDataTable}
        />
      )}
    </div>
  );
}

import type { ChartGridConfig, ChartPadding } from "../types";
import { ChartGrid } from "./ChartGrid";
import { type ChartReferenceLine, ChartReferenceLines } from "./ChartReferenceLines";

interface CartesianAxesProps {
  width: number;
  height: number;
  pad: Required<ChartPadding>;
  scaleX: (index: number) => number;
  scaleY: (value: number) => number;
  ticksY: readonly number[];
  linesX: readonly number[];
  labelsX?: readonly { x: number; text: string | number }[] | undefined;
  showGrid: boolean | ChartGridConfig;
  showLabels: boolean;
  formatTickX?: ((value: string | number, index: number) => string | number) | undefined;
  formatTickY?: ((value: number) => string | number) | undefined;
  /** Value formatter for reference line labels; falls back to `formatTickY`. */
  formatValue?: ((value: number) => string | number) | undefined;
  xAxisLabel?: string | undefined;
  yAxisLabel?: string | undefined;
  referenceLines?: readonly ChartReferenceLine[] | undefined;
  minValue: number;
  maxValue: number;
}

/**
 * Vertical cartesian axes: grid/labels, optional axis titles and reference
 * lines. Reference bands stay in each chart because their index-band geometry
 * differs between line/area and category-based bar charts.
 */
export function CartesianAxes({
  width,
  height,
  pad,
  scaleX,
  scaleY,
  ticksY,
  linesX,
  labelsX,
  showGrid,
  showLabels,
  formatTickX,
  formatTickY,
  formatValue,
  xAxisLabel,
  yAxisLabel,
  referenceLines = [],
  minValue,
  maxValue,
}: CartesianAxesProps) {
  return (
    <>
      {(showGrid || showLabels) && (
        <ChartGrid
          width={width}
          height={height}
          pad={pad}
          scaleY={scaleY}
          scaleX={scaleX}
          ticksY={ticksY}
          linesX={linesX}
          labelsX={showLabels ? labelsX : undefined}
          horizontal={
            typeof showGrid === "object" ? (showGrid.horizontal ?? true) : Boolean(showGrid)
          }
          vertical={typeof showGrid === "object" ? (showGrid.vertical ?? false) : false}
          strokeDasharray={typeof showGrid === "object" ? showGrid.strokeDasharray : undefined}
          stroke={typeof showGrid === "object" ? showGrid.stroke : undefined}
          showLabelsY={Boolean(showGrid)}
          showLabelsX={showLabels}
          formatTickY={formatTickY}
          formatTickX={formatTickX}
        />
      )}

      {(xAxisLabel || yAxisLabel) && (
        <g className="shin-chart-axis-titles">
          {xAxisLabel && (
            <text
              x={pad.left + (width - pad.left - pad.right) / 2}
              y={height - 4}
              textAnchor="middle"
              className="shin-chart-axis-title"
            >
              {xAxisLabel}
            </text>
          )}
          {yAxisLabel && (
            <text
              x={12}
              y={pad.top + (height - pad.top - pad.bottom) / 2}
              textAnchor="middle"
              transform={`rotate(-90 12 ${pad.top + (height - pad.top - pad.bottom) / 2})`}
              className="shin-chart-axis-title"
            >
              {yAxisLabel}
            </text>
          )}
        </g>
      )}

      <ChartReferenceLines
        lines={referenceLines}
        scaleY={scaleY}
        pad={pad}
        width={width}
        formatValue={formatValue ?? formatTickY}
        minValue={minValue}
        maxValue={maxValue}
      />
    </>
  );
}

import { formatDefaultTick } from "./chart-utils";
import type { ChartPadding } from "./types";

export interface ChartGridProps {
  /** Canvas total width in pixels */
  width: number;
  /** Canvas total height in pixels */
  height: number;
  /** Padding box definition */
  pad: Required<ChartPadding>;
  /** Explicit pixel coordinates for horizontal lines */
  linesY?: readonly number[] | undefined;
  /** Explicit pixel coordinates for vertical lines */
  linesX?: readonly number[] | undefined;
  /** Labels and their pixel positions on Y-axis */
  labelsY?: readonly { y: number; text: string | number }[] | undefined;
  /** Labels and their pixel positions on X-axis */
  labelsX?: readonly { x: number; text: string | number }[] | undefined;
  /** Scale mapping numeric Y value to SVG Y pixel (fallback if linesY/labelsY not provided) */
  scaleY?: ((val: number) => number) | undefined;
  /** Scale mapping X index/value to SVG X pixel (fallback if linesX/labelsX not provided) */
  scaleX?: ((val: number) => number) | undefined;
  /** Array of values for horizontal Y gridlines */
  ticksY?: readonly number[] | undefined;
  /** Array of values/indices for vertical X gridlines */
  ticksX?: readonly (number | string)[] | undefined;
  /** Render horizontal lines (default: true) */
  horizontal?: boolean | undefined;
  /** Render vertical lines (default: false) */
  vertical?: boolean | undefined;
  /** SVG dash pattern (default: "3 3") */
  strokeDasharray?: string | undefined;
  /** Stroke color or CSS custom property (default: "var(--shin-border)") */
  stroke?: string | undefined;
  /** Stroke thickness in pixels (default: 1) */
  strokeWidth?: number | undefined;
  /** Show Y-axis tick numeric labels (default: true) */
  showLabelsY?: boolean | undefined;
  /** Show X-axis tick labels (default: false) */
  showLabelsX?: boolean | undefined;
  /** Custom formatter for Y tick labels */
  formatTickY?: ((val: number) => string | number) | undefined;
  /** Custom formatter for X tick labels */
  formatTickX?: ((val: number | string, index: number) => string | number) | undefined;
  /** Optional class name */
  className?: string | undefined;
}

/**
 * ChartGrid - Ultra-lightweight, pure SVG coordinate grid micro-primitive.
 * Server-compatible by default with zero client runtime overhead.
 */
export function ChartGrid({
  width,
  height,
  pad,
  linesY,
  linesX,
  labelsY,
  labelsX,
  scaleY,
  scaleX,
  ticksY = [],
  ticksX = [],
  horizontal = true,
  vertical = false,
  strokeDasharray = "3 3",
  stroke = "var(--shin-border)",
  strokeWidth = 1,
  showLabelsY = true,
  showLabelsX = false,
  formatTickY = formatDefaultTick,
  formatTickX = (val) => String(val),
  className,
}: ChartGridProps) {
  const x1 = pad.left;
  const x2 = width - pad.right;
  const y1 = pad.top;
  const y2 = height - pad.bottom;

  // Resolve horizontal grid line pixel positions
  const computedLinesY: readonly number[] =
    linesY ?? (scaleY && ticksY.length > 0 ? ticksY.map((t) => scaleY(t)) : []);

  // Resolve Y-axis labels
  const computedLabelsY: readonly { y: number; text: string | number }[] =
    labelsY ??
    (scaleY && ticksY.length > 0
      ? ticksY.map((t) => ({ y: scaleY(t), text: formatTickY(t) }))
      : []);

  // Resolve vertical grid line pixel positions
  const computedLinesX: readonly number[] =
    linesX ??
    (scaleX && ticksX.length > 0
      ? ticksX.map((t, i) => (typeof t === "number" ? scaleX(t) : scaleX(i)))
      : []);

  // Resolve X-axis labels
  const computedLabelsX: readonly { x: number; text: string | number }[] =
    labelsX ??
    (scaleX && ticksX.length > 0
      ? ticksX.map((t, i) => ({
          x: typeof t === "number" ? scaleX(t) : scaleX(i),
          text: formatTickX(t, i),
        }))
      : []);

  return (
    <g className={className ? `shin-chart-grid ${className}` : "shin-chart-grid"}>
      {/* Horizontal Y Gridlines */}
      {horizontal &&
        computedLinesY.map((y, idx) => (
          <g key={`grid-h-${idx}`} className="shin-chart-grid-row">
            <line
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke={stroke}
              strokeDasharray={strokeDasharray}
              strokeWidth={strokeWidth}
              className="shin-chart-grid-line"
            />
          </g>
        ))}

      {/* Y-axis numeric labels */}
      {showLabelsY &&
        computedLabelsY.map((item) => (
          <text
            key={`label-y-${item.y}-${item.text}`}
            x={x1 - 8}
            y={item.y + 3}
            textAnchor="end"
            fontSize={10}
            fill="var(--shin-fg-muted)"
            className="shin-chart-grid-text"
          >
            {item.text}
          </text>
        ))}

      {/* Vertical X Gridlines */}
      {vertical &&
        computedLinesX.map((x, idx) => (
          <g key={`grid-v-${idx}`} className="shin-chart-grid-col">
            <line
              x1={x}
              y1={y1}
              x2={x}
              y2={y2}
              stroke={stroke}
              strokeDasharray={strokeDasharray}
              strokeWidth={strokeWidth}
              className="shin-chart-grid-line"
            />
          </g>
        ))}

      {/* X-axis category / tick labels */}
      {showLabelsX &&
        computedLabelsX.map((item) => (
          <text
            key={`label-x-${item.x}-${item.text}`}
            x={item.x}
            y={y2 + 16}
            textAnchor="middle"
            fontSize={10}
            fill="var(--shin-fg-muted)"
            className="shin-chart-grid-text"
          >
            {item.text}
          </text>
        ))}
    </g>
  );
}

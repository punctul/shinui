import type { ChartPadding } from "./types";

export interface ChartReferenceLine {
  /** Data value the line marks on the value axis. */
  value: number;
  /** Optional label rendered at the axis end of the line. */
  label?: string;
  /** Stroke color (default: var(--shin-danger)). */
  stroke?: string;
  /** SVG stroke-dasharray (default: "4 4"). */
  strokeDasharray?: string;
}

export interface ChartReferenceLinesProps {
  lines: readonly ChartReferenceLine[];
  scaleY: (value: number) => number;
  pad: Required<ChartPadding>;
  width: number;
  /** Fallback label formatter when `label` is omitted. */
  formatValue?: ((value: number) => string | number) | undefined;
  /** Value-axis minimum; lines below it are clipped away. */
  minValue?: number | undefined;
  /** Value-axis maximum; lines above it are clipped away. */
  maxValue?: number | undefined;
}

/**
 * Horizontal reference/threshold lines for cartesian charts (targets, SLAs,
 * averages). Rendered inside the chart `<svg>` after the grid. Values outside
 * the current domain are skipped so they cannot draw over the legend/axis.
 */
export function ChartReferenceLines({
  lines,
  scaleY,
  pad,
  width,
  formatValue,
  minValue,
  maxValue,
}: ChartReferenceLinesProps) {
  const visibleLines = lines.filter((line) => {
    if (minValue !== undefined && line.value < minValue) return false;
    if (maxValue !== undefined && line.value > maxValue) return false;
    return true;
  });

  if (visibleLines.length === 0) return null;

  return (
    <g className="shin-chart-reference-lines">
      {visibleLines.map((line, index) => {
        const y = scaleY(line.value);
        const label = line.label ?? String(formatValue?.(line.value) ?? line.value);

        return (
          <g key={`${line.value}-${index}`} className="shin-chart-reference-line">
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y}
              y2={y}
              stroke={line.stroke ?? "var(--shin-danger)"}
              strokeDasharray={line.strokeDasharray ?? "4 4"}
              strokeWidth={1}
            />
            <text
              x={width - pad.right}
              y={y - 4}
              textAnchor="end"
              className="shin-chart-reference-label"
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

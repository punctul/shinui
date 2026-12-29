import { getSquarifiedTreemap } from "@punctul/shared/math";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, CSSProperties, Ref } from "react";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartRectPatternOverlay } from "../chart/parts/ChartPattern";
import { renderChartState } from "../chart/parts/ChartState";
import { ChartSurface } from "../chart/parts/ChartSurface";
import {
  type ChartFitProps,
  type ChartPattern,
  type ChartStateProps,
  DEFAULT_SERIES_COLORS,
} from "../chart/types";
import { defaultFormatValue, toFiniteNumber, truncateSvgLabel } from "../chart/utils/chart-utils";

export interface TreemapDataItem {
  label: string;
  value: number;
  color?: ShinColorProp | undefined;
  /** Optional CVD hatch overlay for the cell (1-4). */
  pattern?: ChartPattern | undefined;
  [key: string]: unknown;
}

export interface TreemapChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Array of hierarchical category items */
  data: readonly TreemapDataItem[];
  /** SVG width in pixels (default: 480) */
  width?: number;
  /** SVG height in pixels (default: 260) */
  height?: number;
  /** Gap between adjacent rectangular cells in pixels (default: 3) */
  gap?: number;
  /** Rounded corner radius on cell rectangles (default: 4) */
  borderRadius?: number;
  /** Primary fallback color token or CSS variable/color */
  color?: ShinColorProp | undefined;
  /** Value formatter for cell titles, labels, and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Render labels inside partitions (default: true) */
  showLabels?: boolean;
  /** Accessible label */
  ariaLabel?: string;
  /** Animate cells entering on mount (default: true; disabled under prefers-reduced-motion) */
  animate?: boolean;
  /** Render a visually hidden data table mirroring the chart data (default: true) */
  accessibleData?: boolean;
  /** Render the accessible data table visibly below the chart (default: false) */
  showDataTable?: boolean;
  /** Forwarded ref for the underlying SVG element */
  ref?: Ref<SVGSVGElement>;
}

export function TreemapChart({
  data,
  width = 480,
  height = 260,
  gap = 3,
  borderRadius = 4,
  color,
  formatValue = defaultFormatValue,
  showLabels = true,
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
}: TreemapChartProps) {
  const safeData = data.map((item) => ({
    ...item,
    value: toFiniteNumber(item.value),
  }));
  const nodes = getSquarifiedTreemap(safeData, {
    x: 0,
    y: 0,
    width,
    height,
  });

  const stateNode = renderChartState({
    loading,
    error,
    empty: data.length === 0 || nodes.length === 0,
    width,
    height,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  // The treemap only draws positive values; keep the table in sync.
  const tableRows = safeData.filter((item) => item.value > 0);

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={
        className ? `shin-treemap-chart-container ${className}` : "shin-treemap-chart-container"
      }
      footer={
        accessibleData ? (
          <ChartDataTable
            visible={showDataTable}
            columns={["Category", "Value"]}
            rows={tableRows.map((item) => [item.label, formatValue(item.value)])}
            caption={ariaLabel ?? "Treemap chart"}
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
        aria-label={ariaLabel ?? "Treemap chart"}
        className="shin-chart-svg"
        ref={ref}
      >
        {nodes.map((node, idx) => {
          const itemColor =
            node.color ?? color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length]!;

          const cellW = Math.max(0, node.width - gap);
          const cellH = Math.max(0, node.height - gap);

          const canFitLabel = cellW > 45 && cellH > 28;
          const canFitSublabel = cellW > 55 && cellH > 44;

          return (
            <g
              key={`treemap-node-${node.label}-${idx}`}
              className="shin-treemap-chart-node"
              {...getColorProps(itemColor, {
                "--shin-stagger": String(Math.min(idx, 24)),
              } as CSSProperties)}
            >
              <rect
                x={node.x}
                y={node.y}
                width={cellW}
                height={cellH}
                rx={borderRadius}
                opacity={0.88}
                className="shin-treemap-chart-cell"
              >
                <title>{`${node.label}: ${formatValue(node.value)}`}</title>
              </rect>

              {node.pattern !== undefined && (
                <ChartRectPatternOverlay
                  x={node.x}
                  y={node.y}
                  width={cellW}
                  height={cellH}
                  pattern={node.pattern}
                  opacity={0.88}
                />
              )}

              {showLabels && canFitLabel && (
                <text x={node.x + 8} y={node.y + 18} className="shin-treemap-chart-label">
                  {truncateSvgLabel(node.label, cellW - 16)}
                </text>
              )}

              {showLabels && canFitSublabel && (
                <text x={node.x + 8} y={node.y + 34} className="shin-treemap-chart-sublabel">
                  {formatValue(node.value)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </ChartSurface>
  );
}

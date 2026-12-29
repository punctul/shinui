import { getSankeyLayout } from "@punctul/shared/math";
import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import { ChartDataTable } from "../chart/parts/ChartDataTable";
import { ChartRectPatternOverlay } from "../chart/parts/ChartPattern";
import { renderChartState } from "../chart/parts/ChartState";
import { ChartSurface } from "../chart/parts/ChartSurface";
import { DEFAULT_SERIES_COLORS } from "../chart/types";
import { defaultFormatValue, truncateSvgLabel } from "../chart/utils/chart-utils";
import type { SankeyChartProps } from "./types";

/**
 * Layered Sankey flow diagram. Pure SVG; node/ribbon geometry comes from
 * `getSankeyLayout`, so the chart stays static and works as a Server Component.
 * Hover highlighting is pure CSS; screen readers get a hidden flow table.
 */
export function SankeyChart({
  nodes,
  links,
  width = 560,
  height = 280,
  nodeWidth = 14,
  nodePadding = 8,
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
}: SankeyChartProps) {
  const layout = getSankeyLayout(nodes, links, { width, height }, { nodeWidth, nodePadding });

  const stateNode = renderChartState({
    loading,
    error,
    empty: nodes.length === 0 || layout.nodes.length === 0,
    width,
    height,
    className,
    fullWidth,
    emptyContent,
  });
  if (stateNode) return stateNode;

  const nodeById = new Map(layout.nodes.map((node) => [node.id, node]));
  const inputColorById = new Map(nodes.map((node) => [node.id, node.color]));
  const inputPatternById = new Map(nodes.map((node) => [node.id, node.pattern]));
  const colorById = new Map<string, ShinColorProp>();
  layout.nodes.forEach((node, index) => {
    colorById.set(
      node.id,
      inputColorById.get(node.id) ??
        color ??
        DEFAULT_SERIES_COLORS[index % DEFAULT_SERIES_COLORS.length]!,
    );
  });

  const tableRows = layout.links.map((link) => {
    const source = nodeById.get(link.source);
    const target = nodeById.get(link.target);
    return [source?.label ?? link.source, target?.label ?? link.target, formatValue(link.value)];
  });

  const table = accessibleData ? (
    <ChartDataTable
      columns={["Source", "Target", "Value"]}
      rows={tableRows}
      caption={ariaLabel ?? "Sankey flow values"}
      visible={showDataTable}
    />
  ) : null;

  return (
    <ChartSurface
      width={width}
      fullWidth={fullWidth}
      animate={animate}
      className={
        className ? `shin-sankey-chart-container ${className}` : "shin-sankey-chart-container"
      }
      footer={table}
    >
      <svg
        {...props}
        ref={ref}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={ariaLabel ?? "Sankey flow chart"}
        className="shin-chart-svg"
      >
        <g className="shin-sankey-chart-links">
          {layout.links.map((link, index) => {
            const linkColor = colorById.get(link.source) ?? color;
            const sourceLabel = nodeById.get(link.source)?.label ?? link.source;
            const targetLabel = nodeById.get(link.target)?.label ?? link.target;
            return (
              <path
                key={`sankey-link-${link.source}-${link.target}-${index}`}
                {...getColorProps(linkColor)}
                d={link.path}
                className="shin-chart-series shin-sankey-chart-link"
              >
                <title>{`${sourceLabel} → ${targetLabel}: ${formatValue(link.value)}`}</title>
              </path>
            );
          })}
        </g>

        {layout.nodes.map((node) => {
          const resolvedColor = colorById.get(node.id) ?? color;
          const nodePattern = inputPatternById.get(node.id);
          const isLastLayer = node.layer === layout.layers - 1;
          const labelX = isLastLayer ? node.x - 6 : node.x + node.width + 6;
          const labelWidth = isLastLayer ? node.x - 10 : width - (node.x + node.width + 10);

          return (
            <g
              key={`sankey-node-${node.id}`}
              {...getColorProps(resolvedColor)}
              className="shin-chart-series shin-sankey-chart-node"
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.width}
                height={Math.max(1, node.height)}
                rx={2}
                className="shin-sankey-chart-node-bar"
              >
                <title>{`${node.label}: ${formatValue(node.value)}`}</title>
              </rect>
              {nodePattern !== undefined && (
                <ChartRectPatternOverlay
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={Math.max(1, node.height)}
                  pattern={nodePattern}
                />
              )}
              {showLabels && labelWidth > 20 ? (
                <text
                  x={labelX}
                  y={node.y + node.height / 2}
                  textAnchor={isLastLayer ? "end" : "start"}
                  dominantBaseline="middle"
                  className="shin-sankey-chart-label"
                >
                  {truncateSvgLabel(node.label, labelWidth)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </ChartSurface>
  );
}

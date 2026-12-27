import type { SankeyLinkInput, SankeyNodeInput } from "@punctul/shared/math";
import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, Ref } from "react";
import type { ChartFitProps, ChartPattern, ChartStateProps } from "../chart/types";

export interface SankeyChartNode extends SankeyNodeInput {
  /** Optional node tint; defaults to the chart series palette. */
  color?: ShinColorProp | undefined;
  /** Optional CVD hatch overlay for the node bar (1-4). */
  pattern?: ChartPattern | undefined;
}

export type SankeyChartLink = SankeyLinkInput;

export interface SankeyChartProps extends ComponentProps<"svg">, ChartFitProps, ChartStateProps {
  /** Flow nodes. Ids must be unique. */
  nodes: readonly SankeyChartNode[];
  /** Directed links between node ids. Cycles are tolerated but backward links are dropped. */
  links: readonly SankeyChartLink[];
  /** SVG width in pixels (default: 560). */
  width?: number | undefined;
  /** SVG height in pixels (default: 280). */
  height?: number | undefined;
  /** Node bar width in pixels (default: 14). */
  nodeWidth?: number | undefined;
  /** Vertical gap between nodes in the same layer in pixels (default: 8). */
  nodePadding?: number | undefined;
  /** Fallback node/link color; per-node `color` wins. */
  color?: ShinColorProp | undefined;
  /** Value formatter for flow titles and the accessible data table (default: String(value)). */
  formatValue?: ((value: number) => string) | undefined;
  /** Render node labels (default: true). */
  showLabels?: boolean | undefined;
  /** Accessible label for the SVG. */
  ariaLabel?: string | undefined;
  /** Fade/scale marks in on mount (default: true). */
  animate?: boolean | undefined;
  /** Render a visually hidden data table mirroring the flows (default: true). */
  accessibleData?: boolean | undefined;
  /** Render the accessible data table visibly below the chart (default: false). */
  showDataTable?: boolean | undefined;
  /** Forwarded ref for the underlying SVG element. */
  ref?: Ref<SVGSVGElement> | undefined;
}

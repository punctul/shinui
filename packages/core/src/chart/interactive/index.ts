// Client-side chart engine: tooltip, crosshair sync, brush, interaction,
// layout and series toggling. Static SVG primitives remain available from
// "@punctul/core/chart".
export * from "..";
export {
  type ChartBrushRect,
  type UseChartBrushOptions,
  type UseChartBrushReturn,
  useChartBrush,
} from "../hooks/use-chart-brush";
export {
  type UseChartInteractionOptions,
  useChartInteraction,
} from "../hooks/use-chart-interaction";
export {
  type ChartLayoutResult,
  type SeriesPathResult,
  useChartLayout,
} from "../hooks/use-chart-layout";
export {
  type UseChartSyncPublisherOptions,
  useChartSyncPublisher,
} from "../hooks/use-chart-sync-publisher";
export {
  type ChartInputData,
  type UseSeriesToggleOptions,
  type UseSeriesToggleResult,
  useSeriesToggle,
} from "../hooks/use-series-toggle";
export { ChartTooltip, type ChartTooltipProps } from "../parts/ChartTooltip";
export {
  getSyncPosition,
  publishSyncPosition,
  useSyncChartIndex,
} from "../utils/chart-sync";

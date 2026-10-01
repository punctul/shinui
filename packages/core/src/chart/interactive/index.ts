// Client-side chart engine: tooltip, crosshair sync, brush, interaction,
// layout and series toggling. Static SVG primitives remain available from
// "@punctul/core/chart".
export * from "..";
export { ChartTooltip, type ChartTooltipProps } from "../ChartTooltip";
export {
  getSyncPosition,
  publishSyncPosition,
  useSyncChartIndex,
} from "../chart-sync";
export {
  type ChartBrushRect,
  type UseChartBrushOptions,
  type UseChartBrushReturn,
  useChartBrush,
} from "../use-chart-brush";
export {
  type UseChartInteractionOptions,
  useChartInteraction,
} from "../use-chart-interaction";
export {
  type ChartLayoutResult,
  type SeriesPathResult,
  useChartLayout,
} from "../use-chart-layout";
export {
  type UseChartSyncPublisherOptions,
  useChartSyncPublisher,
} from "../use-chart-sync-publisher";
export {
  type ChartInputData,
  type UseSeriesToggleOptions,
  type UseSeriesToggleResult,
  useSeriesToggle,
} from "../use-series-toggle";

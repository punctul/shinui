// Server-safe chart primitives. Interactive hooks and ChartTooltip live in
// "@punctul/core/chart/interactive" (client entry); chart components live in
// their own subpaths (LineChart, BarChart, ...).
export {
  ChartDataTable,
  type ChartDataTableProps,
} from "./parts/ChartDataTable";
export { ChartGrid, type ChartGridProps } from "./parts/ChartGrid";
export { ChartLegend, type ChartLegendProps } from "./parts/ChartLegend";
export {
  ChartPatternDefs,
  ChartRectPatternOverlay,
  ChartSeriesPatternDefs,
  chartHatchUrl,
  chartSeriesHatchUrl,
  resolveSeriesDash,
} from "./parts/ChartPattern";
export {
  type ChartReferenceArea,
  type ChartReferenceAreaAxis,
  ChartReferenceAreas,
  type ChartReferenceAreasProps,
} from "./parts/ChartReferenceAreas";
export {
  type ChartReferenceLine,
  ChartReferenceLines,
  type ChartReferenceLinesProps,
} from "./parts/ChartReferenceLines";
export type {
  ChartBrushLabels,
  ChartDataPoint,
  ChartFitProps,
  ChartGridConfig,
  ChartLegendItem,
  ChartMarkerShape,
  ChartPadding,
  ChartPattern,
  ChartSeries,
  ChartStateProps,
  ChartTooltipData,
  ChartTooltipItem,
} from "./types";
export { DEFAULT_SERIES_COLORS } from "./types";
export {
  buildChartDataTable,
  type ChartDataTableModel,
  DEFAULT_CHART_COLORS,
  getSampledIndices,
  normalizeData,
} from "./utils/chart-utils";

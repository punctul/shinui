// Server-safe chart primitives. Interactive hooks and ChartTooltip live in
// "@punctul/core/chart/interactive" (client entry); chart components live in
// their own subpaths (LineChart, BarChart, ...).
export {
  ChartDataTable,
  type ChartDataTableProps,
} from "./ChartDataTable";
export { ChartGrid, type ChartGridProps } from "./ChartGrid";
export { ChartLegend, type ChartLegendProps } from "./ChartLegend";
export {
  ChartPatternDefs,
  ChartRectPatternOverlay,
  ChartSeriesPatternDefs,
  chartHatchUrl,
  chartSeriesHatchUrl,
  resolveSeriesDash,
} from "./ChartPattern";
export {
  type ChartReferenceArea,
  type ChartReferenceAreaAxis,
  ChartReferenceAreas,
  type ChartReferenceAreasProps,
} from "./ChartReferenceAreas";
export {
  type ChartReferenceLine,
  ChartReferenceLines,
  type ChartReferenceLinesProps,
} from "./ChartReferenceLines";
export {
  buildChartDataTable,
  type ChartDataTableModel,
  DEFAULT_CHART_COLORS,
  getSampledIndices,
  normalizeData,
} from "./chart-utils";
export type {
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

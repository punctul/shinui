"use client";

import { BarChart } from "@punctul/core/bar-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface BarChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  dataset: "single" | "multi";
  color: string;
  barMode: "grouped" | "stacked";
  layout: "vertical" | "horizontal";
  gridMode: "horizontal" | "both";
  barRadius: number;
  showLegend: boolean;
  showLabels: boolean;
  xTicksCount: number;
  maxPoints: number;
  interactive: boolean;
  showReferenceLine: boolean;
  showReferenceBand: boolean;
  brushZoom: boolean;
  height: number;
  valueFormat: "number" | "currency";
}

const singleSeriesData = [
  { label: "Q3-23", value: 320 },
  { label: "Q4-23", value: 480 },
  { label: "Q1-24", value: 420 },
  { label: "Q2-24", value: 650 },
  { label: "Q3-24", value: 890 },
  { label: "Q4-24", value: 1250 },
  { label: "Q1-25", value: 980 },
  { label: "Q2-25", value: 1420 },
];

const multiSeriesData = [
  { quarter: "Q3-23", sales: 320, profit: 120, expenses: 200 },
  { quarter: "Q4-23", sales: 480, profit: 180, expenses: 300 },
  { quarter: "Q1-24", sales: 420, profit: 180, expenses: 240 },
  { quarter: "Q2-24", sales: 650, profit: 260, expenses: 390 },
  { quarter: "Q3-24", sales: 890, profit: 340, expenses: 550 },
  { quarter: "Q4-24", sales: 1250, profit: 520, expenses: 730 },
  { quarter: "Q1-25", sales: 980, profit: 400, expenses: 580 },
  { quarter: "Q2-25", sales: 1420, profit: 600, expenses: 820 },
];

const seriesDefinitions = [
  { key: "sales", label: "Gross Sales", color: "chart-1" },
  { key: "profit", label: "Net Profit", color: "chart-2", pattern: 1 as const },
  { key: "expenses", label: "Expenses", color: "chart-4", pattern: 3 as const },
];

function BarChartPreview({ values }: { values: BarChartPlaygroundProps }) {
  const [domain, setDomain] = useState<[number, number] | null>(null);
  const isMulti = values.dataset === "multi";
  const referenceAreaAxis = values.layout === "horizontal" ? "x" : "y";

  return (
    <>
      <div>
        <Heading level={4} size="h5">
          {isMulti
            ? `Financial Breakdown (${values.barMode === "grouped" ? "Grouped" : "Stacked"} $k)`
            : "Quarterly Revenue ($k)"}
        </Heading>
        <Text variant="muted">Categorical bar visualization with automatic domain ticks.</Text>
      </div>

      <BarChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        animate={values.animate}
        data={isMulti ? multiSeriesData : singleSeriesData}
        series={isMulti ? seriesDefinitions : undefined}
        xKey={isMulti ? "quarter" : undefined}
        color={values.color as ShinColorProp}
        barMode={values.barMode}
        layout={values.layout}
        width={520}
        height={values.height}
        barRadius={values.barRadius}
        showGrid={{ horizontal: true, vertical: values.gridMode === "both" }}
        showLabels={values.showLabels}
        xTicksCount={values.xTicksCount}
        maxPoints={values.maxPoints}
        legend={values.showLegend}
        interactive={values.interactive}
        referenceLines={
          values.showReferenceLine ? [{ value: 1000, label: "Target 1,000k" }] : undefined
        }
        referenceAreas={
          values.showReferenceBand
            ? [
                {
                  axis: referenceAreaAxis,
                  from: 800,
                  to: 1200,
                  label: "Target zone",
                },
              ]
            : undefined
        }
        xDomain={values.brushZoom ? (domain ?? undefined) : undefined}
        onBrushChange={values.brushZoom ? setDomain : undefined}
        formatValue={values.valueFormat === "currency" ? (value: number) => `$${value}` : undefined}
      />
    </>
  );
}

export const Playground = definePlayground<BarChartPlaygroundProps>({
  component: "BarChart",
  controls: {
    ...chartCommonControls,
    dataset: {
      options: ["single", "multi"],
      default: "multi",
      description: "Single series bars or multi-series comparison",
    },
    color: {
      kind: "color",
      default: "primary",
      options: ["primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Primary bar fill color token in single series mode",
    },
    barMode: {
      options: ["grouped", "stacked"],
      default: "grouped",
      description: "Grouped side-by-side or stacked totals",
    },
    layout: {
      options: ["vertical", "horizontal"],
      default: "vertical",
      description: "Vertical columns or horizontal bars",
    },
    gridMode: {
      options: ["horizontal", "both"],
      default: "horizontal",
      description: "Horizontal or 2D grid ticks",
    },
    barRadius: {
      min: 0,
      max: 8,
      step: 1,
      default: 4,
      description: "Rounded bar cap radius in px",
    },
    showLegend: {
      default: true,
      description: "Display top interactive legend",
    },
    showLabels: {
      default: true,
      description: "Show category labels on the value axis",
    },
    xTicksCount: {
      min: 4,
      max: 12,
      step: 1,
      default: 8,
      description: "Target number of category tick labels",
    },
    maxPoints: {
      min: 2,
      max: 500,
      step: 1,
      default: 500,
      description: "Maximum bars rendered; larger datasets are evenly sampled",
    },
    interactive: {
      default: true,
      description: "Enable hover highlighting and tooltips",
    },
    showReferenceLine: {
      default: false,
      description: "Draw a 1,000k revenue target line",
    },
    showReferenceBand: {
      default: false,
      description: "Shade the 800k–1,200k target band",
    },
    brushZoom: {
      default: false,
      description: "Enable drag/keyboard brush zoom",
    },
    height: {
      min: 180,
      max: 320,
      step: 20,
      default: 240,
      description: "SVG viewport height in pixels",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by tooltips, reference labels, and the data table",
    },
  },
  snippet: (values) => {
    const shared = `  barMode="${values.barMode}"
  layout="${values.layout}"
  width={540}
  height={${values.height}}
  barRadius={${values.barRadius}}${values.showLabels ? "" : "\n  showLabels={false}"}${
    values.xTicksCount !== 8 ? `\n  xTicksCount={${values.xTicksCount}}` : ""
  }${values.maxPoints !== 500 ? `\n  maxPoints={${values.maxPoints}}` : ""}${values.interactive ? "" : "\n  interactive={false}"}${values.showLegend ? "\n  legend" : ""}${
    values.showReferenceLine ? '\n  referenceLines={[{ value: 1000, label: "Target 1,000k" }]}' : ""
  }${
    values.showReferenceBand
      ? `\n  referenceAreas={[{ axis: "${values.layout === "horizontal" ? "x" : "y"}", from: 800, to: 1200, label: "Target zone" }]}`
      : ""
  }${values.brushZoom ? "\n  xDomain={domain ?? undefined}\n  onBrushChange={setDomain}" : ""}${
    values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value}' : ""
  }`;

    return values.dataset === "multi"
      ? `<BarChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={multiSeriesData}
  series={seriesDefinitions}
  xKey="quarter"
${shared}
/>`
      : `<BarChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={singleSeriesData}
  color="${values.color}"
${shared}
/>`;
  },
  render: (values) => <BarChartPreview values={values} />,
});

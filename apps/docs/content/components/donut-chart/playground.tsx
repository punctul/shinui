"use client";

import { DonutChart } from "@punctul/core/donut-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface DonutChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  mode: "multi" | "single";
  color: string;
  strokeWidth: number;
  singleValue: number;
  total: number;
  showCenter: boolean;
  showLegend: boolean;
  legendPosition: "top" | "bottom" | "left" | "right";
  legendIndicator: "dot" | "line" | "rect";
  size: number;
  valueFormat: "number" | "currency";
}

const budgetSegments = [
  { label: "Engineering", value: 45, color: "chart-1" as const },
  { label: "Marketing", value: 25, color: "chart-2" as const },
  { label: "Operations", value: 18, color: "chart-3" as const },
  { label: "Support", value: 12, color: "chart-4" as const },
];

function legendSnippet(values: DonutChartPlaygroundProps): string {
  if (!values.showLegend) return "";
  return `\n  showLegend\n  legendPosition="${values.legendPosition}"\n  legendIndicator="${values.legendIndicator}"`;
}

export const Playground = definePlayground<DonutChartPlaygroundProps>({
  component: "DonutChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    mode: {
      options: ["multi", "single"],
      default: "multi",
      description: "Multi-segment distribution or single progress ring",
    },
    color: {
      kind: "color",
      default: "primary",
      options: ["primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Color token for single ring progress mode",
    },
    strokeWidth: {
      min: 8,
      max: 24,
      step: 2,
      default: 16,
      description: "Stroke thickness in px",
    },
    singleValue: {
      min: 0,
      max: 100,
      step: 5,
      default: 75,
      description: "Progress percentage for single mode",
    },
    total: {
      min: 10,
      max: 200,
      step: 10,
      default: 100,
      description: "Maximum progress value in single mode",
    },
    showCenter: {
      default: true,
      description: "Render custom content in the donut center",
    },
    showLegend: {
      demo: true,
      default: true,
      description: "Render the visual legend",
    },
    legendPosition: {
      options: ["top", "bottom", "left", "right"],
      default: "bottom",
      description: "Placement of the legend relative to the ring",
    },
    legendIndicator: {
      options: ["dot", "line", "rect"],
      default: "dot",
      description: "Legend marker shape",
    },
    size: {
      min: 120,
      max: 220,
      step: 10,
      default: 180,
      description: "Diameter of the donut circle in px",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by the accessible data table",
    },
  },
  snippet: (values) =>
    values.mode === "multi"
      ? `<DonutChart${values.fullWidth ? "\n  fullWidth" : ""}
  segments={budgetSegments}
  size={${values.size}}
  strokeWidth={${values.strokeWidth}}${values.showCenter ? "\n  centerContent={<span>Total Budget</span>}" : ""}${legendSnippet(values)}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value + "k"}' : ""}
/>`
      : `<DonutChart${values.fullWidth ? "\n  fullWidth" : ""}
  value={${values.singleValue}}
  total={${values.total}}
  size={${values.size}}
  strokeWidth={${values.strokeWidth}}
  color="${values.color}"${values.showCenter ? `\n  centerContent={<span>${values.singleValue}%</span>}` : ""}${legendSnippet(values)}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value + "k"}' : ""}
/>`,
  render: (values) => (
    <>
      {values.mode === "multi" ? (
        <DonutChart
          fullWidth={values.fullWidth}
          accessibleData={values.accessibleData}
          showDataTable={values.showDataTable}
          segments={budgetSegments}
          size={values.size}
          strokeWidth={values.strokeWidth}
          showLegend={values.showLegend}
          legendPosition={values.legendPosition}
          legendIndicator={values.legendIndicator}
          formatValue={
            values.valueFormat === "currency" ? (value: number) => `$${value}k` : undefined
          }
          centerContent={
            values.showCenter ? (
              <div className="text-center">
                <Heading level={4} size="h4">
                  $2.4M
                </Heading>
                <Text variant="caption">BUDGET</Text>
              </div>
            ) : undefined
          }
        />
      ) : (
        <DonutChart
          fullWidth={values.fullWidth}
          accessibleData={values.accessibleData}
          showDataTable={values.showDataTable}
          animate={values.animate}
          value={values.singleValue}
          total={values.total}
          size={values.size}
          strokeWidth={values.strokeWidth}
          color={values.color as ShinColorProp}
          showLegend={values.showLegend}
          legendPosition={values.legendPosition}
          legendIndicator={values.legendIndicator}
          formatValue={
            values.valueFormat === "currency" ? (value: number) => `$${value}k` : undefined
          }
          centerContent={
            values.showCenter ? (
              <div className="text-center">
                <Heading level={4} size="h3">
                  {values.singleValue}%
                </Heading>
                <Text variant="caption">DONE</Text>
              </div>
            ) : undefined
          }
        />
      )}
    </>
  ),
});

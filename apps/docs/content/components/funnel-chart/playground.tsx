"use client";

import { FunnelChart } from "@punctul/core/funnel-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface FunnelChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  color: string;
  gap: number;
  showPercentages: boolean;
  width: number;
  height: number;
  valueFormat: "number" | "currency";
}

const funnelStages = [
  { label: "Website Visitors", value: 24500, color: "chart-1", pattern: 1 as const },
  { label: "Sign-Up Initiated", value: 11200, color: "chart-2", pattern: 2 as const },
  { label: "Account Created", value: 6800, color: "chart-3", pattern: 3 as const },
  { label: "Activated Trial", value: 3400, color: "chart-4", pattern: 4 as const },
  { label: "Converted to Pro", value: 1250, color: "chart-5", pattern: 1 as const },
];

export const Playground = definePlayground<FunnelChartPlaygroundProps>({
  component: "FunnelChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Primary gradient tone override for funnel stages",
    },
    gap: {
      min: 2,
      max: 12,
      step: 1,
      default: 4,
      description: "Spacing between funnel trapezoid slices",
    },
    showPercentages: {
      default: true,
      description: "Show conversion drop-off percentage badges",
    },
    width: {
      min: 280,
      max: 560,
      step: 20,
      default: 540,
      description: "SVG viewport width in pixels",
    },
    height: {
      min: 180,
      max: 320,
      step: 20,
      default: 260,
      description: "SVG viewport height in pixels",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by badges, titles, and the data table",
    },
  },
  snippet: (values) => {
    const colorAttr =
      values.color && values.color !== "default" ? `\n  color="${values.color}"` : "";
    return `<FunnelChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={funnelStages}
  width={${values.width}}
  height={${values.height}}${colorAttr}
  gap={${values.gap}}${values.showPercentages ? "\n  showPercentages" : ""}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value}' : ""}
/>`;
  },
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          User Acquisition Funnel
        </Heading>
        <Text variant="muted">
          Trapezoid geometry with retention rate relative to initial step.
        </Text>
      </div>

      <FunnelChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        data={funnelStages}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        width={values.width}
        height={values.height}
        gap={values.gap}
        showPercentages={values.showPercentages}
        formatValue={values.valueFormat === "currency" ? (value: number) => `$${value}` : undefined}
      />
    </>
  ),
});

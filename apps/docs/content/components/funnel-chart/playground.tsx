"use client";

import { FunnelChart } from "@punctul/core/funnel-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface FunnelChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  color: string;
  gap: number;
  showPercentages: boolean;
  width: number;
  height: number;
}

const funnelStages = [
  { label: "Website Visitors", value: 24500, color: "chart-1" },
  { label: "Sign-Up Initiated", value: 11200, color: "chart-2" },
  { label: "Account Created", value: 6800, color: "chart-3" },
  { label: "Activated Trial", value: 3400, color: "chart-4" },
  { label: "Converted to Pro", value: 1250, color: "chart-5" },
];

export const Playground = definePlayground<FunnelChartPlaygroundProps>({
  component: "FunnelChart",
  controls: {
    ...chartCommonControls,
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
  },
  snippet: (values) => {
    const colorAttr =
      values.color && values.color !== "default" ? `\n  color="${values.color}"` : "";
    return `<FunnelChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={funnelStages}
  width={${values.width}}
  height={${values.height}}${colorAttr}
  gap={${values.gap}}${values.showPercentages ? "\n  showPercentages" : ""}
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
        animate={values.animate}
        data={funnelStages}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        width={values.width}
        height={values.height}
        gap={values.gap}
        showPercentages={values.showPercentages}
      />
    </>
  ),
});

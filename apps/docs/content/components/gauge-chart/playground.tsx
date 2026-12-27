"use client";

import { GaugeChart } from "@punctul/core/gauge-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface GaugeChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  value: number;
  min: number;
  max: number;
  showThresholds: boolean;
  showThresholdTicks: boolean;
  color: string;
  sweepAngle: "180" | "240" | "280";
  strokeWidth: number;
  size: number;
  valueFormat: "number" | "percent";
}

const thresholds = [
  { value: 60, color: "success" as const },
  { value: 85, color: "warning" as const },
  { value: 100, color: "danger" as const },
];

export const Playground = definePlayground<GaugeChartPlaygroundProps>({
  component: "GaugeChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    value: {
      min: 0,
      max: 100,
      step: 1,
      default: 74,
      description: "Current gauge needle reading",
    },
    min: {
      min: 0,
      max: 50,
      step: 5,
      default: 0,
      description: "Minimum domain value",
    },
    max: {
      min: 50,
      max: 200,
      step: 10,
      default: 100,
      description: "Maximum domain value",
    },
    showThresholds: {
      default: true,
      description: "Show normal/warning/critical threshold zones",
    },
    showThresholdTicks: {
      default: true,
      description: "Draw the small tick marks across the arc at each threshold",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Arc stroke color override (overrides default threshold zones)",
    },
    sweepAngle: {
      options: ["180", "240", "280"],
      default: "240",
      description: "Degrees of arc swept by the gauge circle",
    },
    strokeWidth: {
      min: 8,
      max: 20,
      step: 2,
      default: 14,
      description: "Stroke width of the arc ring",
    },
    size: {
      min: 140,
      max: 220,
      step: 10,
      default: 190,
      description: "Dimension width/height of the gauge",
    },
    valueFormat: {
      options: ["number", "percent"],
      default: "number",
      description: "Value formatter used by the aria label, caption, and accessible data table",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color !== "default" ? `\n  color="${values.color}"` : "";
    const thresholdAttr =
      values.showThresholds && values.color === "default" ? "\n  thresholds={thresholds}" : "";

    return `<GaugeChart${values.fullWidth ? "\n  fullWidth" : ""}
  value={${values.value}}
  min={${values.min}}
  max={${values.max}}
  size={${values.size}}
  strokeWidth={${values.strokeWidth}}
  sweepAngle={${values.sweepAngle}}${colorAttr}${thresholdAttr}${values.showThresholdTicks ? "" : "\n  showThresholdTicks={false}"}
  centerContent={<span>${values.value}%</span>}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "percent" ? '\n  formatValue={(value) => value + "%"}' : ""}
/>`;
  },
  render: (values) => (
    <div className="flex flex-col items-center gap-md">
      <div className="text-center">
        <Heading level={4} size="h5">
          Cluster CPU Utilization
        </Heading>
        <Text variant="muted">
          Dynamic threshold zones: &lt;60% normal, 60-85% warning, &gt;85% critical.
        </Text>
      </div>

      <GaugeChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        value={values.value}
        min={values.min}
        max={values.max}
        size={values.size}
        strokeWidth={values.strokeWidth}
        sweepAngle={Number(values.sweepAngle)}
        thresholds={values.showThresholds && values.color === "default" ? thresholds : undefined}
        showThresholdTicks={values.showThresholdTicks}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        formatValue={values.valueFormat === "percent" ? (value: number) => `${value}%` : undefined}
        centerContent={
          <div className="text-center">
            <Heading level={4} size="h3">
              {values.value}%
            </Heading>
            <div
              className="text-shin-2xs font-semibold tracking-shin-wider"
              style={{
                color:
                  values.value > 85
                    ? "var(--shin-danger)"
                    : values.value > 60
                      ? "var(--shin-warning)"
                      : "var(--shin-success)",
              }}
            >
              {values.value > 85 ? "CRITICAL" : values.value > 60 ? "WARNING" : "HEALTHY"}
            </div>
          </div>
        }
      />
    </div>
  ),
});

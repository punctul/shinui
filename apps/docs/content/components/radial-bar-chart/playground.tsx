"use client";

import { RadialBarChart } from "@punctul/core/radial-bar-chart";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface RadialBarChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  size: number;
  strokeWidth: number;
  gap: number;
  showLegend: boolean;
  legendPosition: "top" | "bottom" | "left" | "right";
  legendIndicator: "dot" | "line" | "rect";
  valueFormat: "number" | "unit";
}

const activityGoals = [
  {
    label: "Move (Active Calories)",
    value: 520,
    max: 600,
    color: "chart-1" as const,
    pattern: 1 as const,
  },
  {
    label: "Exercise (Minutes)",
    value: 42,
    max: 45,
    color: "chart-2" as const,
    pattern: 2 as const,
  },
  {
    label: "Stand (Hours)",
    value: 11,
    max: 12,
    color: "chart-3" as const,
    pattern: 3 as const,
  },
  {
    label: "Mindfulness (Minutes)",
    value: 18,
    max: 20,
    color: "chart-4" as const,
    pattern: 4 as const,
  },
];

export const Playground = definePlayground<RadialBarChartPlaygroundProps>({
  component: "RadialBarChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    size: {
      min: 160,
      max: 280,
      step: 10,
      default: 200,
      description: "Outer diameter of the concentric rings in px",
    },
    strokeWidth: {
      min: 8,
      max: 18,
      step: 1,
      default: 12,
      description: "Arc stroke width in px",
    },
    gap: {
      min: 2,
      max: 8,
      step: 1,
      default: 4,
      description: "Spacing between concentric rings",
    },
    showLegend: {
      demo: true,
      default: true,
      description: "Display progress indicators legend",
    },
    legendPosition: {
      options: ["top", "bottom", "left", "right"],
      default: "bottom",
      description: "Placement of the legend relative to the rings",
    },
    legendIndicator: {
      options: ["dot", "line", "rect"],
      default: "dot",
      description: "Legend marker shape",
    },
    valueFormat: {
      options: ["number", "unit"],
      default: "number",
      description: "Value formatter used by the accessible data table",
    },
  },
  snippet: (values) => `<RadialBarChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={activityGoals}
  size={${values.size}}
  strokeWidth={${values.strokeWidth}}
  gap={${values.gap}}${values.showLegend ? `\n  showLegend\n  legendPosition="${values.legendPosition}"\n  legendIndicator="${values.legendIndicator}"` : ""}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "unit" ? '\n  formatValue={(value) => value + " pts"}' : ""}
/>`,
  render: (values) => (
    <div className="flex flex-col items-center gap-md">
      <div className="text-center">
        <Heading level={4} size="h5">
          Fitness & Health Activity Rings
        </Heading>
        <Text variant="muted">Concentric SVG arcs with smooth CSS stroke transitions.</Text>
      </div>

      <RadialBarChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        data={activityGoals}
        size={values.size}
        strokeWidth={values.strokeWidth}
        gap={values.gap}
        showLegend={values.showLegend}
        legendPosition={values.legendPosition}
        legendIndicator={values.legendIndicator}
        formatValue={values.valueFormat === "unit" ? (value: number) => `${value} pts` : undefined}
      />
    </div>
  ),
});

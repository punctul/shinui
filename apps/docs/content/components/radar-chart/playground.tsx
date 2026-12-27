"use client";

import { RadarChart } from "@punctul/core/radar-chart";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface RadarChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  levels: "3" | "4" | "5" | "6";
  fillOpacity: number;
  showLabels: boolean;
  showDots: boolean;
  max: number;
  size: number;
  color: "accent" | "primary" | "success";
  pattern: "none" | "1" | "2" | "3" | "4";
  valueFormat: "number" | "percent";
}

const webVitalsData = [
  { label: "Performance", value: 96 },
  { label: "Accessibility", value: 98 },
  { label: "Best Practices", value: 95 },
  { label: "SEO Score", value: 100 },
  { label: "PWA Standard", value: 88 },
  { label: "Core Vitals (INP)", value: 92 },
];

export const Playground = definePlayground<RadarChartPlaygroundProps>({
  component: "RadarChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    levels: {
      options: ["3", "4", "5", "6"],
      default: "4",
      description: "Number of concentric radar polygon rings",
    },
    fillOpacity: {
      min: 0.1,
      max: 0.6,
      step: 0.05,
      default: 0.25,
      description: "Polygon fill opacity",
    },
    showLabels: {
      default: true,
      description: "Show axis labels around the polygon",
    },
    showDots: {
      default: true,
      description: "Render vertex dots on the radar polygon",
    },
    max: {
      min: 50,
      max: 150,
      step: 10,
      default: 100,
      description: "Maximum value represented by the outer ring",
    },
    size: {
      min: 220,
      max: 340,
      step: 20,
      default: 280,
      description: "Viewport diameter in pixels",
    },
    color: {
      demo: true,
      options: ["accent", "primary", "success"],
      default: "accent",
      description: "Polygon stroke and fill color",
    },
    pattern: {
      options: ["none", "1", "2", "3", "4"],
      default: "1",
      description: "CVD hatch overlay clipped to the polygon (1-4)",
    },
    valueFormat: {
      options: ["number", "percent"],
      default: "number",
      description: "Value formatter used by the accessible data table",
    },
  },
  snippet: (values) => `<RadarChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={webVitalsData}
  size={${values.size}}
  max={${values.max}}
  levels={${values.levels}}
  color="${values.color}"
  fillOpacity={${values.fillOpacity}}${values.pattern === "none" ? "" : `\n  pattern={${values.pattern}}`}${values.showLabels ? "" : "\n  showLabels={false}"}${values.showDots ? "" : "\n  showDots={false}"}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "percent" ? '\n  formatValue={(value) => value + "%"}' : ""}
/>`,
  render: (values) => (
    <div className="flex flex-col items-center">
      <div className="text-center mb-md">
        <Heading level={4} size="h5">
          Lighthouse & Core Web Vitals Audit
        </Heading>
        <Text variant="muted">Polar coordinate projection with concentric polygon rings.</Text>
      </div>

      <RadarChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        data={webVitalsData}
        size={values.size}
        max={values.max}
        levels={Number(values.levels)}
        color={values.color}
        pattern={values.pattern === "none" ? undefined : (Number(values.pattern) as 1 | 2 | 3 | 4)}
        fillOpacity={values.fillOpacity}
        showLabels={values.showLabels}
        showDots={values.showDots}
        formatValue={values.valueFormat === "percent" ? (value: number) => `${value}%` : undefined}
      />
    </div>
  ),
});

"use client";

import { TreemapChart } from "@punctul/core/treemap-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface TreemapChartPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  color: string;
  gap: number;
  borderRadius: number;
  showLabels: boolean;
  height: number;
  valueFormat: "number" | "kilobytes";
}

const bundleAssets = [
  { label: "JavaScript (.js)", value: 480, color: "chart-1" },
  { label: "Image Assets (.webp)", value: 340, color: "chart-2" },
  { label: "Stylesheets (.css)", value: 160, color: "chart-3" },
  { label: "Web Fonts (.woff2)", value: 120, color: "chart-4" },
  { label: "SVG Icons", value: 65, color: "chart-5" },
  { label: "JSON Manifests", value: 35, color: "chart-6" },
];

export const Playground = definePlayground<TreemapChartPlaygroundProps>({
  component: "TreemapChart",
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
      description: "Base color tone override for treemap tiles",
    },
    gap: {
      min: 1,
      max: 8,
      step: 1,
      default: 3,
      description: "Spacing between adjacent rectangular tiles",
    },
    borderRadius: {
      min: 0,
      max: 10,
      step: 1,
      default: 4,
      description: "Border radius of individual tiles in px",
    },
    showLabels: {
      default: true,
      description: "Show tile labels and values",
    },
    height: {
      min: 180,
      max: 340,
      step: 20,
      default: 260,
      description: "SVG viewport height in pixels",
    },
    valueFormat: {
      options: ["number", "kilobytes"],
      default: "number",
      description: "Value formatter used by tile titles, labels, and the data table",
    },
  },
  snippet: (values) => {
    const colorAttr =
      values.color && values.color !== "default" ? `\n  color="${values.color}"` : "";
    return `<TreemapChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={bundleAssets}
  width={560}
  height={${values.height}}${colorAttr}
  gap={${values.gap}}
  borderRadius={${values.borderRadius}}${values.showLabels ? "" : "\n  showLabels={false}"}${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "kilobytes" ? '\n  formatValue={(value) => value + " KB"}' : ""}
/>`;
  },
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          Web Production Bundle Composition (KB)
        </Heading>
        <Text variant="muted">
          Squarified 2D rectangular treemap partition calculated mathematically.
        </Text>
      </div>

      <TreemapChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        data={bundleAssets}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        width={540}
        height={values.height}
        gap={values.gap}
        borderRadius={values.borderRadius}
        showLabels={values.showLabels}
        formatValue={
          values.valueFormat === "kilobytes" ? (value: number) => `${value} KB` : undefined
        }
      />
    </>
  ),
});

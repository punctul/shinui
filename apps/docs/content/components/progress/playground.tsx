"use client";

import { Progress } from "@punctul/core/progress";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface ProgressPlaygroundProps {
  value: number;
  max: number;
  color: string;
  variant: "primary" | "success" | "warning" | "danger";
  density: "compact" | "default" | "ultra";
  indeterminate: boolean;
  showValue: boolean;
  label: string;
}

export const Playground = definePlayground<ProgressPlaygroundProps>({
  component: "Progress",
  controls: {
    value: {
      default: 68,
      min: 0,
      max: 100,
      step: 1,
    },
    max: {
      default: 100,
      min: 50,
      max: 200,
      step: 10,
      description: "Maximum progress value",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Semantic intent color token",
    },
    variant: {
      options: ["primary", "success", "warning", "danger"],
      default: "primary",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    indeterminate: {
      default: false,
    },
    showValue: {
      demo: true,
      default: true,
    },
    label: {
      default: "Exporting project artifacts",
    },
  },
  snippet: (values) => `<Progress
  value={${values.value}}
  max={${values.max}}
  variant="${values.variant}"
  density="${values.density}"${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.indeterminate ? "\n  indeterminate" : ""}${values.showValue ? "\n  showValue" : ""}
  label="${values.label}"
/>`,
  render: (values) => {
    return (
      <Progress
        value={values.value}
        max={values.max}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        variant={values.variant}
        density={values.density}
        indeterminate={values.indeterminate}
        showValue={values.showValue}
        label={values.label.length > 0 ? values.label : undefined}
      />
    );
  },
});

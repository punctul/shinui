"use client";

import { Progress } from "@punctul/core/progress";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface ProgressPlaygroundProps {
  value: number;
  max: number;
  color: string;
  density: "compact" | "default" | "ultra";
  indeterminate: boolean;
  showValue: boolean;
  label: string;
  indeterminateLabel: string;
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
    indeterminateLabel: {
      demo: true,
      default: "Loading...",
      description: "Accessible value text while indeterminate",
    },
  },
  snippet: (values) => `<Progress
  value={${values.value}}
  max={${values.max}}
  density="${values.density}"${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.indeterminate ? "\n  indeterminate" : ""}${values.showValue ? "\n  showValue" : ""}
  label="${values.label}"
  indeterminateLabel="${values.indeterminateLabel}"
/>`,
  render: (values) => {
    return (
      <Progress
        value={values.value}
        max={values.max}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        density={values.density}
        indeterminate={values.indeterminate}
        showValue={values.showValue}
        label={values.label.length > 0 ? values.label : undefined}
        indeterminateLabel={values.indeterminateLabel || undefined}
      />
    );
  },
});

"use client";

import { Slider } from "@punctul/core/slider";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface SliderPlaygroundProps {
  value: number;
  color: string;
  min: number;
  max: number;
  step: number;
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  showValue: boolean;
  showValueTooltip: boolean;
  label: string;
}

export const Playground = definePlayground<SliderPlaygroundProps>({
  component: "Slider",
  controls: {
    value: {
      default: 65,
      min: 0,
      max: 100,
      step: 1,
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Active track and thumb color token",
    },
    min: {
      default: 0,
      min: 0,
      max: 50,
      step: 5,
    },
    max: {
      default: 100,
      min: 50,
      max: 200,
      step: 10,
    },
    step: {
      default: 1,
      min: 1,
      max: 10,
      step: 1,
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    showValue: {
      demo: true,
      default: true,
    },
    showValueTooltip: {
      default: false,
    },
    label: {
      default: "Master volume",
    },
  },
  snippet: (values) => `<Slider
  defaultValue={${values.value}}
  min={${values.min}}
  max={${values.max}}
  step={${values.step}}
  density="${values.density}"${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.disabled ? "\n  disabled" : ""}${values.showValue ? "\n  showValue" : ""}${values.showValueTooltip ? "\n  showValueTooltip" : ""}
  label="${values.label}"
/>`,
  render: (values) => {
    return (
      <Slider
        key={`slider-${values.value}-${values.min}-${values.max}`}
        defaultValue={values.value}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        min={values.min}
        max={values.max}
        step={values.step}
        density={values.density}
        disabled={values.disabled}
        showValue={values.showValue}
        showValueTooltip={values.showValueTooltip}
        label={values.label.length > 0 ? values.label : undefined}
      />
    );
  },
});

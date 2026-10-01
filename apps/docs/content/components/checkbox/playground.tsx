"use client";

import { Checkbox } from "@punctul/core/checkbox";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface CheckboxPlaygroundProps {
  checked: boolean;
  color: string;
  indeterminate: boolean;
  disabled: boolean;
  density: "compact" | "default" | "ultra";
  label: string;
  description: string;
  error: string;
}

export const Playground = definePlayground<CheckboxPlaygroundProps>({
  component: "Checkbox",
  controls: {
    checked: {
      default: true,
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Active checkmark box color token",
    },
    indeterminate: {
      default: false,
    },
    disabled: {
      default: false,
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    label: {
      default: "Enable auto-deployment",
    },
    description: {
      default: "Trigger CI/CD pipeline upon git tag pushes",
    },
    error: {
      default: "",
      description: "Optional validation error message",
    },
  },
  snippet: (values) => `<Checkbox
  defaultChecked={${values.checked}}${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.indeterminate ? "\n  indeterminate" : ""}${values.disabled ? "\n  disabled" : ""}
  density="${values.density}"
  label="${values.label}"
  description="${values.description}"${values.error.length > 0 ? `\n  error="${values.error}"` : ""}
/>`,
  render: (values) => {
    return (
      <Checkbox
        key={`checkbox-${values.checked}`}
        defaultChecked={values.checked}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        indeterminate={values.indeterminate}
        disabled={values.disabled}
        density={values.density}
        label={values.label}
        description={values.description.length > 0 ? values.description : undefined}
        error={values.error.length > 0 ? values.error : undefined}
      />
    );
  },
});

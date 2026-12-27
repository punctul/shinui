"use client";

import { Switch } from "@punctul/core/switch";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface SwitchPlaygroundProps {
  checked: boolean;
  color: string;
  disabled: boolean;
  density: "compact" | "default" | "ultra";
  label: string;
  description: string;
  error: string;
}

export const Playground = definePlayground<SwitchPlaygroundProps>({
  component: "Switch",
  controls: {
    checked: {
      default: true,
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Active toggle track color token",
    },
    disabled: {
      default: false,
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    label: {
      default: "Deployment notifications",
    },
    description: {
      default: "Alerts are sent to the workspace admins.",
    },
    error: {
      default: "",
      description: "Validation message; hides the description and sets aria-invalid",
    },
  },
  snippet: (values) => `<Switch
  defaultChecked={${values.checked}}${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.disabled ? "\n  disabled" : ""}
  density="${values.density}"
  label="${values.label}"${values.description ? `\n  description="${values.description}"` : ""}${values.error ? `\n  error="${values.error}"` : ""}
/>`,
  render: (values) => {
    return (
      <Switch
        key={`switch-${values.checked}`}
        defaultChecked={values.checked}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        disabled={values.disabled}
        density={values.density}
        label={values.label}
        description={values.description || undefined}
        error={values.error || undefined}
      />
    );
  },
});

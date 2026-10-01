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
  },
  snippet: (values) => `<Switch
  defaultChecked={${values.checked}}${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.disabled ? "\n  disabled" : ""}
  density="${values.density}"
  label="${values.label}"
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
      />
    );
  },
});

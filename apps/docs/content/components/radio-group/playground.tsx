"use client";

import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface RadioGroupPlaygroundProps {
  density: "compact" | "default" | "ultra";
  color: string;
  orientation: "vertical" | "horizontal";
  variant: "default" | "pill" | "bordered";
  disabled: boolean;
  value: "light" | "dark" | "system";
}

export const Playground = definePlayground<RadioGroupPlaygroundProps>({
  component: "RadioGroup",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    color: {
      kind: "color",
      default: "primary",
      options: ["primary", "secondary", "accent", "success", "warning", "danger"],
    },
    orientation: {
      options: ["vertical", "horizontal"],
      default: "vertical",
    },
    variant: {
      options: ["default", "pill", "bordered"],
      default: "default",
      description: "Standard radio list, pill segmented control, or bordered segmented control",
    },
    disabled: {
      default: false,
    },
    value: {
      options: ["light", "dark", "system"],
      default: "system",
    },
  },
  snippet: (values) => {
    const description = (text: string) =>
      values.variant === "default" ? ` description="${text}"` : "";

    return `<RadioGroup variant="${values.variant}" density="${values.density}" orientation="${values.orientation}" color="${values.color}" defaultValue="${values.value}">\n  <RadioGroupItem value="light" label="Light theme"${description("Crisp light background with OKLCH tokens")} />\n  <RadioGroupItem value="dark" label="Dark theme"${description("Deep dark background with high contrast")} />\n  <RadioGroupItem value="system" label="System preference"${description("Automatically syncs with OS theme")} />\n</RadioGroup>`;
  },
  render: (values) => {
    const description = (text: string) => (values.variant === "default" ? text : undefined);

    return (
      <RadioGroup
        key={`radio-${values.variant}-${values.value}`}
        variant={values.variant}
        density={values.density}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        orientation={values.orientation}
        disabled={values.disabled}
        defaultValue={values.value}
      >
        <RadioGroupItem
          value="light"
          label="Light theme"
          description={description("Crisp light background with OKLCH tokens")}
        />
        <RadioGroupItem
          value="dark"
          label="Dark theme"
          description={description("Deep dark background with high contrast")}
        />
        <RadioGroupItem
          value="system"
          label="System preference"
          description={description("Automatically syncs with OS theme")}
        />
      </RadioGroup>
    );
  },
});

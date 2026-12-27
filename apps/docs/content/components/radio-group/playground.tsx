"use client";

import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface RadioGroupPlaygroundProps {
  density: "compact" | "default" | "ultra";
  color: string;
  orientation: "vertical" | "horizontal";
  variant: "default" | "soft" | "outline";
  disabled: boolean;
  value: "light" | "dark" | "system";
  label: string;
  description: string;
  error: string;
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
      options: ["default", "soft", "outline"],
      default: "default",
      description: "Standard radio list, soft segmented control, or outline segmented control",
    },
    disabled: {
      default: false,
    },
    value: {
      options: ["light", "dark", "system"],
      default: "system",
    },
    label: {
      default: "Theme",
    },
    description: {
      default: "Choose how the interface looks.",
    },
    error: {
      default: "",
      description: "Validation message; hides the description and sets aria-invalid",
    },
  },
  snippet: (values) => {
    const itemDescription = (text: string) =>
      values.variant === "default" ? ` description="${text}"` : "";
    const groupDescription = values.error
      ? `\n  error="${values.error}"`
      : values.description
        ? `\n  description="${values.description}"`
        : "";

    return `<RadioGroup variant="${values.variant}" density="${values.density}" orientation="${values.orientation}" color="${values.color}" defaultValue="${values.value}"${
      values.label ? `\n  label="${values.label}"` : ""
    }${groupDescription}>\n  <RadioGroupItem value="light" label="Light theme"${itemDescription("Crisp light background with OKLCH tokens")} />\n  <RadioGroupItem value="dark" label="Dark theme"${itemDescription("Deep dark background with high contrast")} />\n  <RadioGroupItem value="system" label="System preference"${itemDescription("Automatically syncs with OS theme")} />\n</RadioGroup>`;
  },
  render: (values) => {
    const itemDescription = (text: string) => (values.variant === "default" ? text : undefined);

    return (
      <RadioGroup
        key={`radio-${values.variant}-${values.value}`}
        variant={values.variant}
        density={values.density}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        orientation={values.orientation}
        disabled={values.disabled}
        defaultValue={values.value}
        label={values.label || undefined}
        description={values.description || undefined}
        error={values.error || undefined}
      >
        <RadioGroupItem
          value="light"
          label="Light theme"
          description={itemDescription("Crisp light background with OKLCH tokens")}
        />
        <RadioGroupItem
          value="dark"
          label="Dark theme"
          description={itemDescription("Deep dark background with high contrast")}
        />
        <RadioGroupItem
          value="system"
          label="System preference"
          description={itemDescription("Automatically syncs with OS theme")}
        />
      </RadioGroup>
    );
  },
});

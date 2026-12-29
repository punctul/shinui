"use client";

import { Badge } from "@punctul/core/badge";
import { definePlayground } from "@/components/playground/define-playground";

interface BadgePlaygroundProps {
  variant: "solid" | "soft" | "outline" | "ghost";
  color: "default" | "primary" | "secondary" | "accent" | "success" | "warning" | "danger";
  density: "compact" | "default" | "ultra";
  dot: boolean;
  startSlot: string;
  endSlot: string;
  count: number;
  overflowCount: number;
  children: string;
}

export const Playground = definePlayground<BadgePlaygroundProps>({
  component: "Badge",
  module: "@punctul/core/badge",
  controls: {
    variant: {
      options: ["solid", "soft", "outline", "ghost"],
      default: "solid",
    },
    color: {
      kind: "color",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      default: "primary",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    dot: {
      default: false,
    },
    startSlot: {
      kind: "slot",
      options: ["sparkles", "clock", "star", "check", "rocket", "none"],
      default: "sparkles",
    },
    endSlot: {
      kind: "slot",
      options: ["none", "arrow", "check", "star"],
      default: "none",
      description: "Optional trailing icon",
    },
    count: {
      default: 0,
      min: 0,
      max: 150,
      step: 1,
    },
    overflowCount: {
      default: 99,
      min: 10,
      max: 100,
      step: 5,
    },
    children: {
      default: "New Feature",
    },
  },
  render: (values, { slotIcon, getSlotIcon }) => {
    const countVal = values.count > 0 ? values.count : undefined;
    const endSlotIcon = values.endSlot === "none" ? undefined : getSlotIcon(values.endSlot);

    return (
      <Badge
        variant={values.variant}
        color={values.color === "default" ? undefined : values.color}
        density={values.density}
        dot={values.dot}
        startSlot={slotIcon}
        endSlot={endSlotIcon}
        {...(countVal !== undefined ? { count: countVal } : {})}
        overflowCount={values.overflowCount}
      >
        {values.children}
      </Badge>
    );
  },
});

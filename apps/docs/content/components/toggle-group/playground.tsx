"use client";

import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { definePlayground } from "@/components/playground/define-playground";

interface ToggleGroupPlaygroundProps {
  variant: "soft" | "outline" | "ghost";
  orientation: "horizontal" | "vertical";
  density: "compact" | "default" | "ultra";
  indicator: "none" | "sliding";
}

export const Playground = definePlayground<ToggleGroupPlaygroundProps>({
  component: "ToggleGroup",
  module: "@punctul/core/toggle-group",
  controls: {
    variant: {
      options: ["soft", "outline", "ghost"],
      default: "soft",
    },
    orientation: {
      options: ["horizontal", "vertical"],
      default: "horizontal",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    indicator: {
      options: ["none", "sliding"],
      default: "none",
    },
  },
  render: (values) => (
    <div className="p-2xl flex items-center justify-center">
      <ToggleGroup
        aria-label="Density"
        variant={values.variant}
        orientation={values.orientation}
        density={values.density}
        indicator={values.indicator}
        defaultValue="default"
      >
        <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
        <ToggleGroupItem value="ultra">Ultra</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
});

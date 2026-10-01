"use client";

import { StatusIndicator } from "@punctul/core/status-indicator";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface StatusIndicatorPlaygroundProps {
  status: "online" | "syncing" | "busy" | "away" | "offline";
  color: string;
  size: "sm" | "md" | "lg";
  ping: boolean;
  label: string;
}

export const Playground = definePlayground<StatusIndicatorPlaygroundProps>({
  component: "StatusIndicator",
  module: "@punctul/core/status-indicator",
  controls: {
    status: {
      options: ["online", "syncing", "busy", "away", "offline"],
      default: "online",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Semantic intent color override",
    },
    size: {
      options: ["sm", "md", "lg"],
      default: "md",
    },
    ping: {
      demo: true,
      default: true,
    },
    label: {
      default: "Operational (Online)",
    },
  },
  render: (values) => {
    return (
      <StatusIndicator
        status={values.status}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        size={values.size}
        ping={values.ping}
        {...(values.label.length > 0 ? { label: values.label } : {})}
      />
    );
  },
});

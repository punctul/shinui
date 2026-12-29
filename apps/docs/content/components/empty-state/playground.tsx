"use client";

import { Button } from "@punctul/core/button";
import { EmptyState } from "@punctul/core/empty-state";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Plus } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface EmptyStatePlaygroundProps {
  variant: "default" | "dashed" | "ghost";
  icon: string;
  title: string;
  description: string;
  hasAction: boolean;
}

export const Playground = definePlayground<EmptyStatePlaygroundProps>({
  component: "EmptyState",
  controls: {
    variant: {
      demo: true,
      options: ["default", "dashed", "ghost"],
      default: "dashed",
    },
    icon: {
      kind: "slot",
      options: ["folder", "file", "search", "rocket"],
      default: "folder",
    },
    title: {
      default: "No active projects",
    },
    description: {
      default: "Get started by creating your first project workspace.",
    },
    hasAction: {
      default: true,
    },
  },
  snippet: (values) =>
    `<EmptyState variant="${values.variant}">\n  <EmptyState.Icon>\n    <${values.icon.charAt(0).toUpperCase() + values.icon.slice(1)} size={36} />\n  </EmptyState.Icon>\n  <EmptyState.Title>${values.title}</EmptyState.Title>\n  <EmptyState.Description>\n    ${values.description}\n  </EmptyState.Description>${
      values.hasAction
        ? '\n  <EmptyState.Actions>\n    <Button variant="solid">Create Project</Button>\n  </EmptyState.Actions>'
        : ""
    }\n</EmptyState>`,
  render: (values, { slotIcon }) => {
    return (
      <EmptyState variant={values.variant}>
        {slotIcon && <EmptyState.Icon>{slotIcon}</EmptyState.Icon>}
        <EmptyState.Title>{values.title}</EmptyState.Title>
        <EmptyState.Description>{values.description}</EmptyState.Description>
        {values.hasAction && (
          <EmptyState.Actions>
            <Button variant="solid" density="compact" startSlot={<Plus size={ICONS.sm} />}>
              Create Project
            </Button>
          </EmptyState.Actions>
        )}
      </EmptyState>
    );
  },
});

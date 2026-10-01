"use client";

import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Button } from "@punctul/core/button";
import { X } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface AlertPlaygroundProps {
  variant: "soft" | "solid" | "outline";
  density: "compact" | "default" | "ultra";
  color: "default" | "success" | "warning" | "danger" | "primary" | "secondary" | "accent";
  leftSlot: string;
  title: string;
  description: string;
  closable: boolean;
}

export const Playground = definePlayground<AlertPlaygroundProps>({
  component: "Alert",
  controls: {
    variant: {
      options: ["soft", "solid", "outline"],
      default: "soft",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
      description: "Padding and typography density",
    },
    color: {
      kind: "color",
      options: ["success", "warning", "danger", "primary", "secondary", "accent"],
      default: "accent",
    },
    leftSlot: {
      kind: "slot",
      options: ["info", "warning", "check", "none"],
      default: "info",
    },
    title: {
      default: "ShinUI Architecture Notice",
    },
    description: {
      default: "Full support for React 19 Server Components and zero bloatware.",
    },
    closable: {
      default: false,
    },
  },
  snippet: (values) =>
    `<Alert variant="${values.variant}" density="${values.density}" color="${values.color}">\n  <AlertTitle>${values.title}</AlertTitle>\n  <AlertDescription>\n    ${values.description}\n  </AlertDescription>\n</Alert>`,
  render: (values, { slotIcon }) => {
    return (
      <Alert
        variant={values.variant}
        density={values.density}
        color={values.color === "default" ? undefined : values.color}
        leftSlot={slotIcon}
        rightSlot={
          values.closable ? (
            <Button
              type="button"
              variant="ghost"
              iconOnly
              density="compact"
              aria-label="Dismiss alert"
            >
              <X size={14} />
            </Button>
          ) : undefined
        }
      >
        <AlertTitle>{values.title}</AlertTitle>
        <AlertDescription>{values.description}</AlertDescription>
      </Alert>
    );
  },
});

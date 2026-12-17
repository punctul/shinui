"use client";

import { IconTile } from "@punctul/core/icon-tile";
import { Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { Palette } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface IconTilePlaygroundProps {
  color: string;
  size: "sm" | "md" | "lg" | "xl";
  variant: "neutral" | "soft" | "solid" | "outline";
}

export const Playground = definePlayground<IconTilePlaygroundProps>({
  component: "IconTile",
  module: "@punctul/core/icon-tile",
  controls: {
    color: {
      kind: "color",
      default: "primary",
      options: ["primary", "secondary", "accent", "success", "warning", "danger", "muted"],
      description: "Semantic intent token or custom CSS color",
    },
    size: {
      options: ["sm", "md", "lg", "xl"],
      default: "md",
    },
    variant: {
      options: ["neutral", "soft", "solid", "outline"],
      default: "neutral",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color === "primary" ? "" : `\n  color="${values.color}"`;
    return `<IconTile${colorAttr}\n  size="${values.size}"\n  variant="${values.variant}"\n>\n  <Palette />\n</IconTile>`;
  },
  render: (values) => {
    const color = values.color as ShinColorProp;

    return (
      <div className="flex items-center gap-sm">
        <IconTile color={color} size={values.size} variant={values.variant} aria-hidden="true">
          <Palette />
        </IconTile>
        <Text as="span" variant="muted">
          Token-driven icon surface
        </Text>
      </div>
    );
  },
});

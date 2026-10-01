"use client";

import { InlineCode, Text } from "@punctul/core/typography";
import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";
import { PresetIcon } from "./preset-icons";
import type { PropControlConfig } from "./types";

const ICON_PRESETS: Record<string, ReactNode> = {
  none: null,
  rocket: <PresetIcon name="rocket" />,
  star: <PresetIcon name="star" />,
  arrow: <PresetIcon name="arrow" />,
  plus: <PresetIcon name="plus" />,
  sparkles: <PresetIcon name="sparkles" />,
  clock: <PresetIcon name="clock" />,
  check: <PresetIcon name="check" />,
  settings: <PresetIcon name="settings" />,
  user: <PresetIcon name="user" />,
  info: <PresetIcon name="info" />,
  warning: <PresetIcon name="warning" />,
  search: <PresetIcon name="search" />,
  share: <PresetIcon name="share" />,
  download: <PresetIcon name="download" />,
  heart: <PresetIcon name="heart" />,
  calendar: <PresetIcon name="calendar" />,
  folder: <PresetIcon name="folder" />,
  file: <PresetIcon name="file" />,
};

/** Lucide export names used by generated code snippets. */
const ICON_IMPORT_NAMES: Record<string, string> = {
  rocket: "Rocket",
  star: "Star",
  arrow: "ArrowRight",
  plus: "Plus",
  sparkles: "Sparkles",
  clock: "Clock",
  check: "Check",
  settings: "Settings",
  user: "User",
  info: "Info",
  warning: "AlertTriangle",
  search: "Search",
  share: "Share2",
  download: "Download",
  heart: "Heart",
  calendar: "Calendar",
  folder: "Folder",
  file: "File",
};

export function getPresetIcon(name: string): ReactNode {
  return ICON_PRESETS[name] ?? null;
}

export function getPresetIconName(name: string): string {
  return ICON_IMPORT_NAMES[name] ?? "";
}

export interface PropControlRowProps {
  name: string;
  config: PropControlConfig;
  children: ReactNode;
  className?: string | undefined;
}

export function PropControlRow({ name, config, children, className }: PropControlRowProps) {
  let typeLabel: string = config.type;
  if (config.type === "select") {
    typeLabel = config.options.join(" | ");
  } else if (config.type === "color") {
    typeLabel = "ShinColorProp";
  }

  return (
    <fieldset className={cn("m-0 min-w-0 p-lg flex flex-col gap-2xs", className)}>
      <legend className="sr-only">{name}</legend>
      <div className="flex items-center justify-between gap-sm">
        <InlineCode>{name}</InlineCode>
        <Text as="span" variant="caption" truncate className="max-w-label" title={typeLabel}>
          <code>{typeLabel}</code>
        </Text>
      </div>
      {config.description && <Text variant="caption">{config.description}</Text>}
      <div className="mt-2xs">{children}</div>
    </fieldset>
  );
}

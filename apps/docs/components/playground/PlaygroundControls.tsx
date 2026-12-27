"use client";

import { Button } from "@punctul/core/button";
import { InlineCode, Text } from "@punctul/core/typography";
import { cn } from "@punctul/shared/style";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { getPresetIconImportName, isPresetIconName, PresetIcon } from "./preset-icons";
import type { PropControlConfig } from "./types";

export function getPresetIcon(name: string): ReactNode {
  return isPresetIconName(name) ? <PresetIcon name={name} /> : null;
}

export function getPresetIconName(name: string): string {
  return getPresetIconImportName(name);
}

interface PropControlRowProps {
  name: string;
  config: PropControlConfig;
  children: ReactNode;
  className?: string | undefined;
  isDefault?: boolean | undefined;
  onReset?: (() => void) | undefined;
}

export function PropControlRow({
  name,
  config,
  children,
  className,
  isDefault = true,
  onReset,
}: PropControlRowProps) {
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
        <a href="#props" title="View prop documentation">
          <InlineCode>{name}</InlineCode>
        </a>
        <div className="flex items-center gap-2xs">
          <Text as="span" variant="caption" truncate className="max-w-label" title={typeLabel}>
            <code>{typeLabel}</code>
          </Text>
          {onReset && !isDefault && (
            <Button
              type="button"
              variant="ghost"
              density="ultra"
              iconOnly
              aria-label={`Restore ${name} to default`}
              title={`Restore ${name} to default`}
              onClick={onReset}
            >
              <RotateCcw size={ICONS.xs} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      {config.description && <Text variant="caption">{config.description}</Text>}
      <div className="mt-2xs">{children}</div>
    </fieldset>
  );
}

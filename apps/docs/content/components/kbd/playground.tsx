"use client";

import { Kbd } from "@punctul/core/kbd";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface KbdPlaygroundProps {
  density: "compact" | "default" | "ultra";
  color: string;
  modifier: "⌘" | "Ctrl" | "Alt" | "Shift";
  keyChar: string;
}

export const Playground = definePlayground<KbdPlaygroundProps>({
  component: "Kbd",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent"],
    },
    modifier: {
      options: ["⌘", "Ctrl", "Alt", "Shift"],
      default: "⌘",
    },
    keyChar: {
      default: "K",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color && values.color !== "default" ? ` color="${values.color}"` : "";
    return `<div className="shortcut-combo">\n  <Kbd density="${values.density}"${colorAttr}>${values.modifier}</Kbd>\n  <span>+</span>\n  <Kbd density="${values.density}"${colorAttr}>${values.keyChar}</Kbd>\n</div>`;
  },
  render: (values) => {
    const colorProp = values.color === "default" ? undefined : (values.color as ShinColorProp);
    return (
      <div className="flex items-center gap-xs text-shin-md text-foreground-muted">
        <span>Trigger command:</span>
        <Kbd density={values.density} color={colorProp}>
          {values.modifier}
        </Kbd>
        <span>+</span>
        <Kbd density={values.density} color={colorProp}>
          {values.keyChar}
        </Kbd>
      </div>
    );
  },
});

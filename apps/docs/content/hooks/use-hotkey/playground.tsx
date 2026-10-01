"use client";

import { Badge } from "@punctul/core/badge";
import { Kbd } from "@punctul/core/kbd";
import { useHotkey } from "@punctul/primitives/a11y";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS, DEMO_LABEL_CLASS, DEMO_ROW_CLASS } from "../demo-styles";

interface UseHotkeyPlaygroundProps {
  combo: "mod+k" | "mod+b" | "shift+?" | "escape" | "mod+enter";
  enabled: boolean;
}

function HotkeyDemo({ combo, enabled }: UseHotkeyPlaygroundProps) {
  const [pressedCount, setPressedCount] = useState(0);

  useHotkey(
    combo,
    () => {
      setPressedCount((c) => c + 1);
    },
    { enabled },
  );

  const keys = combo.split("+");

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <span className={DEMO_LABEL_CLASS}>Active Shortcut</span>
        <div className="flex items-center gap-xs">
          {keys.map((k, i) => (
            <span key={k} className="flex items-center gap-xs">
              {i > 0 && <span className="text-foreground-muted text-shin-sm">+</span>}
              <Kbd className="text-shin-md px-sm py-2xs">
                {k === "mod" ? "Cmd / Ctrl" : k.toUpperCase()}
              </Kbd>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-sm">
        <Badge variant={enabled ? "solid" : "soft"}>
          {enabled ? "● Listener Active" : "○ Listener Inactive"}
        </Badge>
        <Badge variant="outline">Triggered: {pressedCount} times</Badge>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        Press the shortcut above anywhere on the screen to observe callback execution.
      </div>
    </>
  );
}

export const Playground = definePlayground<UseHotkeyPlaygroundProps>({
  component: "useHotkey",
  inspectorTitle: "Hook Parameters",
  controls: {
    combo: {
      options: ["mod+k", "mod+b", "shift+?", "escape", "mod+enter"],
      default: "mod+k",
      description: "Cross-platform shortcut mapping ('mod' maps to Cmd on Mac, Ctrl on Win)",
    },
    enabled: {
      default: true,
      description: "Active status of keydown listener",
    },
  },
  snippet: (values) =>
    `import { useHotkey } from "@punctul/primitives/a11y";\n\nuseHotkey(\n  "${values.combo}",\n  (e) => {\n    console.log("Triggered shortcut:", "${values.combo}");\n  },\n  { enabled: ${values.enabled} },\n);`,
  render: (values) => <HotkeyDemo key={`${values.combo}-${values.enabled}`} {...values} />,
});

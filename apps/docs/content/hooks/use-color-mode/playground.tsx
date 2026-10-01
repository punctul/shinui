"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { useColorMode } from "@punctul/primitives/sensors";
import { definePlayground } from "@/components/playground/define-playground";

export const Playground = definePlayground({
  component: "useColorMode",
  module: "@punctul/primitives/sensors",
  controls: {},
  render: () => {
    const { mode, resolvedMode, setMode } = useColorMode({
      storageKey: "shinui-color-mode-demo",
    });

    return (
      <>
        <div className="flex items-center gap-sm text-shin-sm">
          <span className="text-foreground-muted">mode:</span>
          <Badge variant="soft" density="compact">
            {mode}
          </Badge>
          <span className="text-foreground-muted">resolved:</span>
          <Badge variant="outline" density="compact">
            {resolvedMode}
          </Badge>
        </div>
        <div className="flex gap-xs">
          <Button variant="outline" density="compact" onClick={() => setMode("light")}>
            Light
          </Button>
          <Button variant="outline" density="compact" onClick={() => setMode("dark")}>
            Dark
          </Button>
          <Button variant="outline" density="compact" onClick={() => setMode("system")}>
            System
          </Button>
        </div>
        <p className="text-shin-xs text-foreground-muted">
          Applying the resolved mode to the DOM (data-theme, class) stays the consumer's job, so a
          blocking pre-hydration script remains the first-paint source of truth.
        </p>
      </>
    );
  },
});

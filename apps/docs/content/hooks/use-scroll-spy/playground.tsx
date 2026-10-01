"use client";

import { Badge } from "@punctul/core/badge";
import { useScrollSpy } from "@punctul/primitives/sensors";
import { definePlayground } from "@/components/playground/define-playground";

const SECTIONS = ["spy-overview", "spy-usage", "spy-api"] as const;

export const Playground = definePlayground({
  component: "useScrollSpy",
  module: "@punctul/primitives/sensors",
  controls: {},
  render: () => {
    const activeId = useScrollSpy(SECTIONS);

    return (
      <div className="w-full flex flex-col gap-lg">
        <div className="flex items-center gap-sm text-shin-sm">
          <span className="text-foreground-muted">Active section:</span>
          <Badge variant="soft" density="compact">
            {activeId ?? "none"}
          </Badge>
        </div>
        <div className="flex flex-col gap-md">
          {SECTIONS.map((id) => (
            <div
              key={id}
              id={id}
              className="rounded-md border border-border p-lg text-shin-sm data-[active=true]:border-primary"
              data-active={activeId === id}
            >
              <span className="font-semibold">#{id}</span>
              <span className="text-foreground-muted"> — scroll this page to spy on it</span>
            </div>
          ))}
        </div>
      </div>
    );
  },
});

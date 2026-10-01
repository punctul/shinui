"use client";

import { Badge } from "@punctul/core/badge";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@punctul/core/hover-card";
import { Sparkline } from "@punctul/core/sparkline";
import { definePlayground } from "@/components/playground/define-playground";

interface HoverCardPlaygroundProps {
  placement: "top" | "bottom" | "left" | "right";
  delayDuration: number;
  showArrow: boolean;
}

export const Playground = definePlayground<HoverCardPlaygroundProps>({
  component: "HoverCard",
  module: "@punctul/core/hover-card",
  controls: {
    placement: {
      options: ["top", "bottom", "left", "right"],
      default: "bottom",
    },
    delayDuration: {
      default: 300,
      min: 0,
      max: 1000,
      step: 50,
    },
    showArrow: {
      default: false,
    },
  },
  render: (values) => (
    <HoverCard placement={values.placement} delayDuration={values.delayDuration}>
      <HoverCardTrigger render={<a href="#hover-card" className="text-shin-md" />}>
        VirtualList benchmarks
      </HoverCardTrigger>
      <HoverCardContent showArrow={values.showArrow}>
        <div className="flex flex-col gap-xs">
          <div className="flex items-center justify-between gap-lg">
            <span className="font-semibold">100,000 rows</span>
            <Badge variant="soft" density="compact">
              120 FPS
            </Badge>
          </div>
          <Sparkline data={[12, 18, 9, 24, 16, 30, 22, 28, 19, 32]} width={220} height={40} />
          <span className="text-shin-sm text-foreground-muted">
            Hover previews stay read-only; use Popover for interactive content.
          </span>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
});

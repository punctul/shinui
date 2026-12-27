"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useSlidingIndicator } from "@punctul/primitives/performance";
import { useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface SlidingIndicatorPlaygroundProps {
  enabled: boolean;
}

const OPTIONS = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
] as const;

function SlidingIndicatorDemo({ enabled }: SlidingIndicatorPlaygroundProps) {
  const [active, setActive] = useState<string>("week");
  const { containerRef, indicatorRef } = useSlidingIndicator<HTMLDivElement>({
    enabled,
    updateKey: active,
    resolveTarget: (container) => container.querySelector<HTMLElement>('[data-active="true"]'),
  });

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Segmented Control</Eyebrow>
        <div
          ref={containerRef}
          className="relative inline-flex items-center gap-2xs rounded-lg border border-border bg-surface-secondary p-2xs"
        >
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 rounded-md bg-primary/15 transition-all duration-300"
          />
          {OPTIONS.map((option) => (
            <Button
              key={option.id}
              type="button"
              density="compact"
              variant="ghost"
              data-active={active === option.id ? "true" : undefined}
              className="relative z-10"
              onClick={() => setActive(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <div className={DEMO_ROW_CLASS}>
        <Badge variant="outline">active: {active}</Badge>
        <Badge variant="outline">enabled: {String(enabled)}</Badge>
      </div>

      <DemoCaption>
        The indicator is a single absolutely-positioned <InlineCode>span</InlineCode>; the hook
        writes its width, height, and transform from the active item&apos;s measured box.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<SlidingIndicatorPlaygroundProps>({
  component: "useSlidingIndicator",
  inspectorTitle: "Hook Parameters",
  controls: {
    enabled: {
      default: true,
      description: "Measure and show the sliding indicator",
    },
  },
  snippet: (values) =>
    `import { useSlidingIndicator } from "@punctul/primitives/performance";\nimport { useState } from "react";\n\nconst [active, setActive] = useState("week");\nconst { containerRef, indicatorRef } = useSlidingIndicator({\n  enabled: ${values.enabled},\n  updateKey: active,\n  resolveTarget: (container) =>\n    container.querySelector('[data-active="true"]'),\n});`,
  render: (values) => <SlidingIndicatorDemo key={String(values.enabled)} {...values} />,
});

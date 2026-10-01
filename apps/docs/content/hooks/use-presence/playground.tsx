"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { usePresence } from "@punctul/primitives/motion";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS, DEMO_LABEL_CLASS, DEMO_ROW_CLASS } from "../demo-styles";

interface UsePresencePlaygroundProps {
  initialOpen: boolean;
  durationMs: number;
}

function PresenceDemo({ initialOpen, durationMs }: UsePresencePlaygroundProps) {
  const [open, setOpen] = useState(initialOpen);
  const { present, ref } = usePresence<HTMLDivElement>(open);

  const phase = open
    ? "Mounted & Visible"
    : present
      ? "Exiting (Waiting for Transition)"
      : "Unmounted (0 DOM Overhead)";

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <span className={DEMO_LABEL_CLASS}>Element Lifecycle</span>
        <div className="flex items-center gap-sm">
          <Badge
            variant={open ? "solid" : "soft"}
            color={open ? "primary" : present ? "accent" : "danger"}
          >
            {phase}
          </Badge>
        </div>
      </div>

      <div className="w-full min-h-36 flex items-center justify-center p-md rounded-lg border border-dashed border-border bg-surface-secondary/30 relative">
        {present ? (
          <div
            ref={ref}
            data-state={open ? "open" : "closed"}
            style={{ transitionDuration: `${durationMs}ms` }}
            className="w-full p-xl rounded-lg bg-surface border border-border shadow-md text-center transition-all ease-out data-[state=open]:opacity-100 data-[state=open]:scale-100 data-[state=closed]:opacity-0 data-[state=closed]:scale-90 select-none"
          >
            <div className="font-bold text-shin-xl text-foreground mb-2xs">✨ Present Element</div>
            <div className="text-shin-sm text-foreground-muted">
              <InlineCode>data-state="{open ? "open" : "closed"}"</InlineCode> | Transition:{" "}
              {durationMs}ms
            </div>
          </div>
        ) : (
          <div className="text-shin-sm text-foreground-muted italic select-none">
            Element is unmounted from the DOM.
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-sm">
        <Button variant={open ? "outline" : "solid"} onClick={() => setOpen((prev) => !prev)}>
          {open ? "Trigger Exit Animation" : "Mount Element"}
        </Button>
      </div>

      <div className="flex items-center gap-sm text-shin-sm">
        <Badge variant="outline">open: {open ? "true" : "false"}</Badge>
        <Badge variant={present ? "soft" : "outline"} color={present ? "primary" : "neutral"}>
          DOM present: {present ? "true" : "false"}
        </Badge>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        <InlineCode>usePresence</InlineCode> keeps nodes in the DOM until CSS transitions settle via{" "}
        <InlineCode>waitForExit</InlineCode>, then signals unmount.
      </div>
    </>
  );
}

export const Playground = definePlayground<UsePresencePlaygroundProps>({
  component: "usePresence",
  inspectorTitle: "Hook Parameters",
  controls: {
    initialOpen: {
      default: true,
      description: "Initial visibility flag",
    },
    durationMs: {
      min: 150,
      max: 1000,
      step: 50,
      default: 300,
      description: "CSS transition duration in milliseconds",
    },
  },
  snippet: (values) =>
    `import { usePresence } from "@punctul/primitives/motion";\nimport { useState } from "react";\n\nconst [open, setOpen] = useState(${values.initialOpen});\nconst { present, ref } = usePresence(open);\n\nif (!present) return null;\n\nreturn (\n  <div\n    ref={ref}\n    data-state={open ? "open" : "closed"}\n    className="transition-all duration-${values.durationMs} data-[state=closed]:opacity-0 data-[state=closed]:scale-90"\n  >\n    Animated Modal Content\n  </div>\n);`,
  render: (values) => (
    <PresenceDemo key={`${values.initialOpen}-${values.durationMs}`} {...values} />
  ),
});

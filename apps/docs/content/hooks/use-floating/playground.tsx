"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useFloating } from "@punctul/primitives/overlay";
import { useRef, useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

type DemoPlacement = "top" | "bottom" | "left" | "right" | "top-start" | "bottom-end";

interface UseFloatingPlaygroundProps {
  placement: DemoPlacement;
  offset: number;
  strategy: "absolute" | "fixed";
  autoOpen: boolean;
}

function FloatingDemo({ placement, offset, strategy, autoOpen }: UseFloatingPlaygroundProps) {
  const [open, setOpen] = useState(autoOpen);
  const referenceRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useFloating({
    open,
    referenceRef,
    contentRef,
    placement,
    strategy,
    offset,
  });

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Anchored Overlay Positioning</Eyebrow>
        <div className="flex items-center gap-xs">
          <Badge variant={open ? "solid" : "soft"}>Status: {open ? "Anchored" : "Hidden"}</Badge>
          <Badge variant="outline">Placement: {placement}</Badge>
          <Badge variant="outline">Offset: {offset}px</Badge>
        </div>
      </div>

      <div className="w-full h-48 rounded-lg border border-border bg-surface-secondary/30 flex items-center justify-center relative overflow-hidden">
        <Button
          ref={referenceRef}
          variant={open ? "solid" : "outline"}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "Anchor Target (Click to Close)" : "Anchor Target (Click to Open)"}
        </Button>

        {open && (
          <div
            ref={contentRef}
            className="z-50 px-md py-sm rounded-lg bg-surface border border-border shadow-xl text-shin-sm font-medium text-foreground select-none pointer-events-none"
          >
            <div className="font-bold text-primary mb-2xs">Anchored Overlay</div>
            <div className="text-shin-xs text-foreground-muted">
              Aligned to <InlineCode>{placement}</InlineCode> (+{offset}px)
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-sm">
        <Button variant="outline" density="compact" onClick={() => setOpen((prev) => !prev)}>
          Toggle Overlay
        </Button>
      </div>

      <DemoCaption>
        <InlineCode>useFloating</InlineCode> utilizes <InlineCode>@floating-ui/dom</InlineCode> with
        GPU transform calculation, viewport collision detection (flip/shift), and{" "}
        <InlineCode>autoUpdate</InlineCode>.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseFloatingPlaygroundProps>({
  component: "useFloating",
  inspectorTitle: "Hook Parameters",
  controls: {
    placement: {
      options: ["bottom", "top", "left", "right", "top-start", "bottom-end"],
      default: "bottom",
      description: "Preferred placement relative to reference anchor",
    },
    offset: {
      min: 0,
      max: 24,
      step: 2,
      default: 8,
      description: "Pixel gap between anchor element and overlay",
    },
    strategy: {
      options: ["absolute", "fixed"],
      default: "absolute",
      description: "CSS positioning strategy",
    },
    autoOpen: {
      default: true,
      description: "Whether overlay is visible by default",
    },
  },
  snippet: (values) =>
    `import { useFloating } from "@punctul/primitives/overlay";\nimport { useRef, useState } from "react";\n\nconst referenceRef = useRef<HTMLButtonElement>(null);\nconst contentRef = useRef<HTMLDivElement>(null);\nconst [open, setOpen] = useState(${values.autoOpen});\n\nuseFloating({\n  open,\n  referenceRef,\n  contentRef,\n  placement: "${values.placement}",\n  offset: ${values.offset},\n  strategy: "${values.strategy}",\n});\n\nreturn (\n  <>\n    <button ref={referenceRef} onClick={() => setOpen(!open)}>Anchor</button>\n    {open && <div ref={contentRef}>Floating Content</div>}\n  </>\n);`,
  render: (values) => (
    <FloatingDemo
      key={`${values.placement}-${values.offset}-${values.strategy}-${values.autoOpen}`}
      {...values}
    />
  ),
});

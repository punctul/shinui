"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useRef, useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

type DemoPlacement = "bottom" | "top" | "right" | "bottom-end";

interface UseFloatingOverlayPlaygroundProps {
  placement: DemoPlacement;
  offset: number;
  escapeKey: boolean;
  outsidePress: boolean;
  focusOut: boolean;
}

function FloatingOverlayDemo({
  placement,
  offset,
  escapeKey,
  outsidePress,
  focusOut,
}: UseFloatingOverlayPlaygroundProps) {
  const [open, setOpen] = useState(true);
  const referenceRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange: setOpen,
    referenceRef,
    contentRef,
    ignoreRefs: [referenceRef],
    restoreFocusOnEscape: referenceRef,
    placement,
    offset,
    escapeKey,
    outsidePress,
    focusOut,
  });

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Anchored Overlay (Dismiss + Presence)</Eyebrow>
        <div className="flex items-center gap-xs">
          <Badge variant={state === "open" ? "solid" : "soft"}>data-state: {state}</Badge>
          <Badge variant="outline">present: {String(present)}</Badge>
          <Badge variant="outline">placement: {placement}</Badge>
        </div>
      </div>

      <div className="w-full h-48 rounded-lg border border-border bg-surface-secondary/30 flex items-center justify-center relative overflow-hidden">
        <Button
          ref={referenceRef}
          variant={open ? "solid" : "outline"}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "Anchor (click to close)" : "Anchor (click to open)"}
        </Button>

        {present && (
          <div
            ref={surfaceRef}
            data-state={state}
            className="z-50 w-56 px-md py-sm rounded-lg bg-surface border border-border shadow-xl text-shin-sm font-medium text-foreground"
          >
            <div className="font-bold text-primary mb-2xs">Dismissible surface</div>
            <div className="text-shin-xs text-foreground-muted">
              Escape {escapeKey ? "closes" : "is ignored"} · outside press{" "}
              {outsidePress ? "closes" : "is ignored"} · focus out{" "}
              {focusOut ? "closes" : "is ignored"}
            </div>
          </div>
        )}
      </div>

      <DemoCaption>
        <InlineCode>useFloatingOverlay</InlineCode> collapses light dismiss,{" "}
        <InlineCode>@floating-ui/dom</InlineCode> positioning and exit presence into one hook.
        Escape returns focus to the anchor.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseFloatingOverlayPlaygroundProps>({
  component: "useFloatingOverlay",
  inspectorTitle: "Hook Options",
  controls: {
    placement: {
      options: ["bottom", "top", "right", "bottom-end"],
      default: "bottom",
      description: "Preferred placement relative to the reference anchor",
    },
    offset: {
      min: 0,
      max: 32,
      step: 2,
      default: 8,
      description: "Pixel gap between the anchor and the surface",
    },
    escapeKey: {
      default: true,
      description: "Dismiss on Escape (restoring focus to the anchor)",
    },
    outsidePress: {
      default: true,
      description: "Dismiss on an outside pointer press",
    },
    focusOut: {
      default: false,
      description: "Dismiss when focus leaves the surface",
    },
  },
  snippet: (values) =>
    `import { useFloatingOverlay } from "@punctul/primitives/overlay";\nimport { useRef, useState } from "react";\n\nconst anchorRef = useRef<HTMLButtonElement>(null);\nconst contentRef = useRef<HTMLDivElement>(null);\nconst [open, setOpen] = useState(false);\n\nconst { present, surfaceRef, state } = useFloatingOverlay({\n  open,\n  onOpenChange: setOpen,\n  referenceRef: anchorRef,\n  contentRef,\n  ignoreRefs: [anchorRef],\n  restoreFocusOnEscape: anchorRef,\n  placement: "${values.placement}",\n  offset: ${values.offset},\n  escapeKey: ${values.escapeKey},\n  outsidePress: ${values.outsidePress},\n  focusOut: ${values.focusOut},\n});\n\nreturn (\n  <>\n    <button ref={anchorRef} onClick={() => setOpen(!open)}>Anchor</button>\n    {present && (\n      <div ref={surfaceRef} data-state={state}>\n        Floating content\n      </div>\n    )}\n  </>\n);`,
  render: (values) => (
    <FloatingOverlayDemo
      key={`${values.placement}-${values.offset}-${values.escapeKey}-${values.outsidePress}-${values.focusOut}`}
      {...values}
    />
  ),
});

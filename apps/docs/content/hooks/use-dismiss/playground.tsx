"use client";

import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useDismiss } from "@punctul/primitives/a11y";
import { useRef, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS } from "../demo-styles";

interface UseDismissPlaygroundProps {
  escapeKey: boolean;
  outsidePress: boolean;
  focusOut: boolean;
}

function DismissDemo({ escapeKey, outsidePress, focusOut }: UseDismissPlaygroundProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useDismiss({
    ref: containerRef,
    enabled: open,
    escapeKey,
    outsidePress,
    focusOut,
    ignoreRefs: [triggerRef],
    restoreFocusOnEscape: triggerRef,
    onDismiss: () => setOpen(false),
  });

  return (
    <>
      <div className="relative inline-flex flex-col items-center">
        <Button
          ref={triggerRef}
          variant={open ? "solid" : "outline"}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "Close Popover" : "Open Light Dismiss Popover"}
        </Button>

        {open && (
          <div
            ref={containerRef}
            className="absolute top-[calc(100%+10px)] z-50 p-lg w-64 rounded-lg border border-border bg-surface shadow-xl flex flex-col gap-xs text-shin-sm select-none"
          >
            <div className="font-bold text-foreground">Light Dismiss Active</div>
            <div className="text-foreground-muted leading-shin-loose">
              {outsidePress && "• Click anywhere outside to dismiss."}
              {outsidePress && escapeKey && <br />}
              {escapeKey && "• Press Escape key to dismiss."}
              {focusOut && (
                <>
                  <br />• Tab out of the popover to dismiss and restore focus.
                </>
              )}
              {!outsidePress &&
                !escapeKey &&
                !focusOut &&
                "• All dismiss methods are disabled in inspector."}
            </div>
          </div>
        )}
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        <InlineCode>useDismiss</InlineCode> detects outside pointer interactions and Escape key
        presses with safe multi-ref boundary exclusion.
      </div>
    </>
  );
}

export const Playground = definePlayground<UseDismissPlaygroundProps>({
  component: "useDismiss",
  inspectorTitle: "Hook Parameters",
  controls: {
    escapeKey: {
      default: true,
      description: "Close overlay when Escape is pressed",
    },
    outsidePress: {
      default: true,
      description: "Close overlay when pointer event occurs outside container",
    },
    focusOut: {
      default: false,
      description: "Close overlay when focus leaves the container",
    },
  },
  snippet: (values) =>
    `import { useDismiss } from "@punctul/primitives/a11y";\nimport { useRef, useState } from "react";\n\nconst [open, setOpen] = useState(false);\nconst overlayRef = useRef<HTMLDivElement>(null);\nconst triggerRef = useRef<HTMLButtonElement>(null);\n\nuseDismiss({\n  ref: overlayRef,\n  enabled: open,\n  escapeKey: ${values.escapeKey},\n  outsidePress: ${values.outsidePress},\n  focusOut: ${values.focusOut},\n  ignoreRefs: [triggerRef],\n  restoreFocusOnEscape: triggerRef,\n  onDismiss: () => setOpen(false),\n});`,
  render: (values) => (
    <DismissDemo
      key={`${values.escapeKey}-${values.outsidePress}-${values.focusOut}`}
      {...values}
    />
  ),
});

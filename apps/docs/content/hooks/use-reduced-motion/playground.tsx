"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import { useReducedMotion } from "@punctul/primitives/sensors";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS, DEMO_LABEL_CLASS, DEMO_ROW_CLASS } from "../demo-styles";

function ReducedMotionDemo() {
  const reduced = useReducedMotion();

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <span className={DEMO_LABEL_CLASS}>Operating-system preference</span>
        <Badge variant="soft" color={reduced ? "warning" : "success"} className="text-shin-lg">
          {reduced ? "● REDUCED MOTION" : "○ FULL MOTION"}
        </Badge>
      </div>

      <div className="flex items-center gap-md">
        <span
          aria-hidden="true"
          className="inline-block size-10 rounded-full bg-primary"
          style={{
            animation: reduced ? "none" : "shin-spin 1.2s linear infinite",
          }}
        />
        <span className="text-shin-sm text-muted">
          {reduced
            ? "JavaScript motion should snap to its final value."
            : "JavaScript motion may interpolate while the preference is off."}
        </span>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        Toggle “Reduce motion” in your OS accessibility settings.{" "}
        <InlineCode>useReducedMotion</InlineCode> subscribes through{" "}
        <InlineCode>useMediaQuery</InlineCode>, so the value updates live without a reload. CSS
        animations should still use <InlineCode>var(--shin-duration-*)</InlineCode> tokens, which
        collapse automatically.
      </div>
    </>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useReducedMotion",
  inspectorTitle: "Hook Telemetry",
  controls: {},
  snippet: () =>
    `import { useReducedMotion } from "@punctul/primitives/sensors";\n\nconst reduced = useReducedMotion();\n\n// Numeric tweens, FLIP, and scroll behavior\nconst behavior = reduced ? "auto" : "smooth";`,
  render: () => <ReducedMotionDemo />,
});

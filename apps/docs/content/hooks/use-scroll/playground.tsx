"use client";

import { Badge } from "@punctul/core/badge";
import { useScroll } from "@punctul/primitives/sensors";
import { useRef } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface UseScrollPlaygroundProps {
  containerHeight: number;
  contentSize: number;
}

function ScrollDemo({ containerHeight, contentSize }: UseScrollPlaygroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { x, y, direction, isScrolling } = useScroll(ref);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-sm text-shin-sm">
        <div className="flex items-center gap-sm">
          <Badge variant="solid">
            X: {Math.round(x)}px | Y: {Math.round(y)}px
          </Badge>
          <Badge variant="soft" color={isScrolling ? "success" : "primary"}>
            {isScrolling ? "Scrolling..." : "Idle"}
          </Badge>
        </div>
        <Badge variant="outline">Direction: {direction}</Badge>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: labeled demo scroll container, not a form fieldset */}
      <div
        ref={ref}
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard operable (WCAG 2.1.1)
        tabIndex={0}
        aria-label="Interactive scroll surface"
        style={{ height: containerHeight }}
        className="w-full overflow-auto rounded-lg border border-border bg-surface relative focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <div
          style={{ width: contentSize, height: contentSize }}
          className="p-xl flex flex-col justify-between bg-[radial-gradient(ellipse_at_center,var(--shin-primary-subtle,rgba(0,0,0,0.06))_10%,transparent_10%)] [background-size:24px_24px]"
        >
          <div className="font-bold text-shin-sm text-primary">↖ Top-Left Origin (0, 0)</div>
          <div className="text-center text-shin-sm text-foreground-muted font-medium">
            Scroll this surface horizontally and vertically with mouse, trackpad, or keyboard.
          </div>
          <div className="text-right font-bold text-shin-sm text-primary">
            Bottom-Right ({contentSize}px, {contentSize}px) ↘
          </div>
        </div>
      </div>
    </>
  );
}

export const Playground = definePlayground<UseScrollPlaygroundProps>({
  component: "useScroll",
  inspectorTitle: "Hook Parameters",
  controls: {
    containerHeight: {
      min: 140,
      max: 260,
      step: 20,
      default: 180,
      description: "Scroll container display height",
    },
    contentSize: {
      min: 400,
      max: 1200,
      step: 100,
      default: 600,
      description: "Width and height of inner scrollable area",
    },
  },
  snippet: (_values) =>
    `import { useScroll } from "@punctul/primitives/sensors";\nimport { useRef } from "react";\n\nconst scrollRef = useRef<HTMLDivElement>(null);\n\n// 60/120 FPS requestAnimationFrame-throttled scroll metrics\nconst { x, y, direction, isScrolling } = useScroll(scrollRef);`,
  render: (values) => (
    <ScrollDemo key={`${values.containerHeight}-${values.contentSize}`} {...values} />
  ),
});

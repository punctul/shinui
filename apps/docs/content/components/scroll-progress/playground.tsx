"use client";

import { ScrollArea } from "@punctul/core/scroll-area";
import { ScrollProgress } from "@punctul/core/scroll-progress";
import { useRef } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface ScrollProgressPlaygroundProps {
  height: number;
}

const DEMO_PARAGRAPHS = [
  "ScrollProgress reads the scroll position of its target container through the shared useScroll sensor.",
  "The fill is a compositor-only scaleX transform, so the browser never recalculates layout while you scroll.",
  "The bar is absolutely positioned inside this preview card; production reading progress uses the default fixed mode.",
  "When the content grows or the container resizes, a ResizeObserver refreshes the scrollable range.",
  "Keyboard users can focus the scroll region below and move through it with the arrow keys.",
];

function ScrollProgressPreview({ height }: ScrollProgressPlaygroundProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative w-full rounded-md border border-border bg-surface overflow-hidden">
      <ScrollProgress
        height={height}
        targetRef={viewportRef}
        position="absolute"
        label="Demo scroll progress"
      />
      <ScrollArea viewportRef={viewportRef} className="h-60 p-lg" aria-label="Scroll progress demo">
        <div className="flex flex-col gap-md pr-sm">
          {DEMO_PARAGRAPHS.map((paragraph) => (
            <p key={paragraph} className="text-shin-sm text-foreground-muted leading-shin-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export const Playground = definePlayground<ScrollProgressPlaygroundProps>({
  component: "ScrollProgress",
  module: "@punctul/core/scroll-progress",
  controls: {
    height: {
      default: 2,
      min: 1,
      max: 8,
      step: 1,
    },
  },
  render: (values) => <ScrollProgressPreview height={values.height} />,
});

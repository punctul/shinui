"use client";

import { Card } from "@punctul/core/card";
import { ScrollArea } from "@punctul/core/scroll-area";
import { ScrollProgress } from "@punctul/core/scroll-progress";
import { Text } from "@punctul/core/typography";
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
    <Card className="relative w-full">
      <ScrollProgress
        height={height}
        targetRef={viewportRef}
        position="absolute"
        label="Demo scroll progress"
      />
      <ScrollArea viewportRef={viewportRef} className="h-60 p-lg" aria-label="Scroll progress demo">
        <div className="flex flex-col gap-md pr-sm">
          {DEMO_PARAGRAPHS.map((paragraph) => (
            <Text key={paragraph} variant="muted" className="pr-sm">
              {paragraph}
            </Text>
          ))}
        </div>
      </ScrollArea>
    </Card>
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

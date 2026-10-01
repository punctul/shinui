"use client";

import { ScrollArea, type ScrollAreaOrientation } from "@punctul/core/scroll-area";
import { definePlayground } from "@/components/playground/define-playground";

interface ScrollAreaPlaygroundProps {
  orientation: ScrollAreaOrientation;
  itemCount: number;
  maxHeight: number;
}

export const Playground = definePlayground<ScrollAreaPlaygroundProps>({
  component: "ScrollArea",
  controls: {
    orientation: {
      options: ["vertical", "horizontal", "both"],
      default: "vertical",
      description: "Active scrolling dimensions",
    },
    itemCount: {
      min: 5,
      max: 40,
      step: 5,
      default: 20,
      description: "Number of rows rendered within container",
    },
    maxHeight: {
      min: 120,
      max: 280,
      step: 20,
      default: 180,
      description: "Container viewport height in pixels",
    },
  },
  snippet: (
    values,
  ) => `<ScrollArea orientation="${values.orientation}" style={{ height: ${values.maxHeight}, width: 300 }}>
  {/* Content to scroll */}
</ScrollArea>`,
  render: (values) => (
    <ScrollArea
      orientation={values.orientation}
      className="w-full border border-border rounded-sm p-md bg-surface"
      style={{ height: values.maxHeight }}
    >
      {values.orientation === "horizontal" ? (
        <div className="w-180 text-shin-md leading-shin-loose">
          Wide content scrolling horizontally with the token-themed scrollbar. Keyboard users can
          Tab into the region and scroll with the arrow keys smoothly.
        </div>
      ) : (
        <div>
          {Array.from({ length: values.itemCount }, (_, index) => (
            <div key={index} className="py-2xs text-shin-md border-b border-border-subtle">
              Log entry #{index + 1} — status: active
            </div>
          ))}
        </div>
      )}
    </ScrollArea>
  ),
});

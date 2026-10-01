"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { useVirtualList } from "@punctul/primitives/performance";
import { useMemo, useRef } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS } from "../demo-styles";

interface UseVirtualListPlaygroundProps {
  itemCount: number;
  itemHeight: number;
  overscan: number;
}

function VirtualListDemo({ itemCount, itemHeight, overscan }: UseVirtualListPlaygroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const items = useMemo(
    () => Array.from({ length: itemCount }, (_, i) => `High-Performance Row #${i + 1}`),
    [itemCount],
  );

  const { virtualItems, totalSize, scrollToIndex } = useVirtualList({
    containerRef,
    itemCount: items.length,
    itemHeight,
    overscan,
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-sm text-shin-sm">
        <div className="flex items-center gap-sm">
          <Badge variant="solid">Total Items: {itemCount.toLocaleString()}</Badge>
          <Badge variant="outline">DOM Rendered: {virtualItems.length} nodes</Badge>
        </div>
        <div className="flex items-center gap-xs">
          <Button variant="outline" density="compact" onClick={() => scrollToIndex(0)}>
            Top
          </Button>
          <Button
            variant="outline"
            density="compact"
            onClick={() => scrollToIndex(Math.floor(itemCount / 2))}
          >
            Mid
          </Button>
          <Button variant="outline" density="compact" onClick={() => scrollToIndex(itemCount - 1)}>
            Bottom
          </Button>
        </div>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: labeled demo scroll container, not a form fieldset */}
      <div
        ref={containerRef}
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard operable (WCAG 2.1.1)
        tabIndex={0}
        aria-label="Virtual scroll demonstration"
        className="h-60 overflow-y-auto rounded-lg border border-border bg-surface relative focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <div style={{ height: totalSize, width: "100%", position: "relative" }}>
          {virtualItems.map((v) => (
            <div
              key={v.index}
              style={{
                position: "absolute",
                top: v.start,
                left: 0,
                width: "100%",
                height: itemHeight,
              }}
              className="flex items-center justify-between px-lg border-b border-border text-shin-sm hover:bg-surface-secondary/50 transition-colors"
            >
              <span className="font-medium text-foreground">{items[v.index]}</span>
              <span className="font-mono text-shin-xs text-foreground-muted">
                Index: {v.index} | Offset: {v.start}px
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        Computed virtual scroll height:{" "}
        <strong className="font-mono text-primary">{totalSize.toLocaleString()}px</strong>. Only
        visible nodes (+ {overscan} buffer) exist in the DOM.
      </div>
    </>
  );
}

export const Playground = definePlayground<UseVirtualListPlaygroundProps>({
  component: "useVirtualList",
  inspectorTitle: "Hook Parameters",
  controls: {
    itemCount: {
      min: 100,
      max: 10000,
      step: 500,
      default: 1000,
      description: "Dataset size to virtualize",
    },
    itemHeight: {
      min: 30,
      max: 70,
      step: 5,
      default: 40,
      description: "Pixel height per row element",
    },
    overscan: {
      min: 1,
      max: 10,
      step: 1,
      default: 4,
      description: "Extra nodes rendered outside viewport",
    },
  },
  snippet: (values) =>
    `import { useVirtualList } from "@punctul/primitives/performance";\nimport { useRef } from "react";\n\nconst containerRef = useRef<HTMLDivElement>(null);\n\nconst { virtualItems, totalSize } = useVirtualList({\n  containerRef,\n  itemCount: ${values.itemCount},\n  itemHeight: ${values.itemHeight},\n  overscan: ${values.overscan},\n});`,
  render: (values) => (
    <VirtualListDemo
      key={`${values.itemCount}-${values.itemHeight}-${values.overscan}`}
      {...values}
    />
  ),
});

"use client";

import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { type FlipTransitionItem, useFlipTransition } from "@punctul/primitives/motion";
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useRef, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface ListItem {
  id: string;
  label: string;
}

const INITIAL_ITEMS: ListItem[] = [
  { id: "alpha", label: "Alpha" },
  { id: "bravo", label: "Bravo" },
  { id: "charlie", label: "Charlie" },
  { id: "delta", label: "Delta" },
];

function FlipTransitionDemo() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const elementsRef = useRef(new Map<string, HTMLLIElement>());
  const offsetsRef = useRef(new Map<string, number>());
  const playFlip = useFlipTransition();

  const reorder = (next: ListItem[]) => {
    for (const [id, element] of elementsRef.current) {
      offsetsRef.current.set(id, element.offsetTop);
    }
    setItems(next);
  };

  useIsomorphicLayoutEffect(() => {
    const moved: FlipTransitionItem[] = [];
    for (const item of items) {
      const element = elementsRef.current.get(item.id);
      if (!element) continue;
      const to = element.offsetTop;
      const from = offsetsRef.current.get(item.id);
      offsetsRef.current.set(item.id, to);
      if (from !== undefined && from !== to) {
        moved.push({ element, from, to });
      }
    }
    playFlip(moved);
  }, [items, playFlip]);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <ul className="relative flex w-full flex-col gap-xs">
          {items.map((item) => (
            <li
              key={item.id}
              ref={(node) => {
                if (node) {
                  elementsRef.current.set(item.id, node);
                } else {
                  elementsRef.current.delete(item.id);
                }
              }}
              className="rounded-md border border-border bg-surface px-md py-sm text-shin-sm text-foreground transition-all duration-300"
            >
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-sm">
        <Button
          type="button"
          variant="outline"
          density="compact"
          onClick={() => reorder(items.toReversed())}
        >
          Reverse order
        </Button>
        <Button
          type="button"
          variant="ghost"
          density="compact"
          onClick={() => reorder(INITIAL_ITEMS)}
        >
          Reset order
        </Button>
      </div>

      <DemoCaption>
        <InlineCode>useFlipTransition</InlineCode> reads the old offsets before state changes,
        inverts the transform, flushes layout, then releases the transition on the next frame.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useFlipTransition",
  inspectorTitle: "Hook Telemetry",
  controls: {},
  snippet: () =>
    `import { useFlipTransition } from "@punctul/primitives/motion";\nimport { useLayoutEffect, useRef } from "react";\n\nconst playFlip = useFlipTransition();\nconst offsets = useRef(new Map<string, number>());\n\n// Read offsets before calling setItems, then after render:\nuseLayoutEffect(() => {\n  const moved = [];\n  for (const item of items) {\n    const el = elements.get(item.id);\n    const to = el.offsetTop;\n    const from = offsets.current.get(item.id);\n    offsets.current.set(item.id, to);\n    if (from !== undefined && from !== to) moved.push({ element: el, from, to });\n  }\n  playFlip(moved);\n}, [items, playFlip]);`,
  render: () => <FlipTransitionDemo />,
});

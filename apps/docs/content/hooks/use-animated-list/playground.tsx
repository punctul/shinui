"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useAnimatedList } from "@punctul/primitives/motion";
import { useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface DemoItem {
  id: string;
  text: string;
  type: "info" | "success" | "warning";
}

const INITIAL_ITEMS: DemoItem[] = [
  { id: "msg-1", text: "Database connection established", type: "success" },
  { id: "msg-2", text: "New API token generated", type: "info" },
  { id: "msg-3", text: "High memory usage detected", type: "warning" },
];

interface UseAnimatedListPlaygroundProps {
  initialCount: number;
}

function AnimatedListDemo({ initialCount }: UseAnimatedListPlaygroundProps) {
  const [items, setItems] = useState<DemoItem[]>(() => INITIAL_ITEMS.slice(0, initialCount));
  const [counter, setCounter] = useState(INITIAL_ITEMS.length + 1);

  const entries = useAnimatedList<DemoItem, HTMLDivElement>(items, (item) => item.id);

  const addItem = () => {
    const id = `msg-${counter}`;
    setCounter((c) => c + 1);
    setItems((prev) => [...prev, { id, text: `Notification item #${counter}`, type: "info" }]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setItems([]);
  };

  const exitingCount = entries.filter((e) => !e.open).length;

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Live Notification Queue</Eyebrow>
        <div className="flex items-center gap-xs">
          <Badge variant="solid">Active: {items.length}</Badge>
          <Badge variant="outline">DOM Nodes: {entries.length}</Badge>
          {exitingCount > 0 && (
            <Badge variant="soft" color="accent">
              Exiting: {exitingCount}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-xs">
        <Button density="compact" onClick={addItem}>
          + Add Notification
        </Button>
        <Button
          variant="outline"
          density="compact"
          disabled={items.length === 0}
          onClick={clearAll}
        >
          Clear All
        </Button>
      </div>

      <div className="w-full min-h-36 flex flex-col gap-xs p-sm rounded-lg border border-border bg-surface-secondary/40">
        {entries.length === 0 ? (
          <div className="py-xl text-center text-shin-sm text-foreground-muted italic">
            Queue is empty. Click "+ Add Notification" to append items.
          </div>
        ) : (
          entries.map(({ key, item, open, ref }) => (
            <div
              key={key}
              ref={ref}
              data-state={open ? "open" : "closed"}
              className="flex items-center justify-between p-sm rounded-sm bg-surface border border-border shadow-xs text-shin-sm transition-all duration-slow ease-out data-[state=closed]:opacity-0 data-[state=closed]:-translate-x-4 data-[state=closed]:scale-95"
            >
              <div className="flex items-center gap-sm">
                <span className="font-mono text-shin-2xs text-foreground-muted">{item.id}</span>
                <span className="font-medium text-foreground">{item.text}</span>
              </div>
              <Button
                variant="ghost"
                density="ultra"
                aria-label={`Remove ${item.text}`}
                onClick={() => removeItem(item.id)}
              >
                ✕
              </Button>
            </div>
          ))
        )}
      </div>

      <DemoCaption>
        Removed items stay rendered with <InlineCode>open: false</InlineCode> until their CSS exit
        transition finishes, then unmount cleanly.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseAnimatedListPlaygroundProps>({
  component: "useAnimatedList",
  inspectorTitle: "Hook Parameters",
  controls: {
    initialCount: {
      min: 1,
      max: 3,
      step: 1,
      default: 3,
      description: "Initial number of items in the queue",
    },
  },
  snippet: () =>
    `import { useAnimatedList } from "@punctul/primitives/motion";\nimport { useState } from "react";\n\nconst [items, setItems] = useState([\n  { id: "1", text: "Item 1" },\n  { id: "2", text: "Item 2" },\n]);\n\nconst entries = useAnimatedList(items, (item) => item.id);\n\nreturn (\n  <ul>\n    {entries.map(({ key, item, open, ref }) => (\n      <li\n        key={key}\n        ref={ref}\n        data-state={open ? "open" : "closed"}\n        className="transition-all duration-300 data-[state=closed]:opacity-0 data-[state=closed]:-translate-x-4"\n      >\n        {item.text}\n      </li>\n    ))}\n  </ul>\n);`,
  render: (values) => <AnimatedListDemo key={values.initialCount} {...values} />,
});

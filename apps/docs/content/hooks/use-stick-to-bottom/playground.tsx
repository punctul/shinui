"use client";

import { Button } from "@punctul/core/button";
import { useStickToBottom } from "@punctul/primitives/performance";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

function StickToBottomDemo() {
  const [lines, setLines] = useState<string[]>(["Line 1", "Line 2", "Line 3"]);
  const { ref, isAtBottom, scrollToBottom } = useStickToBottom<HTMLDivElement>();

  return (
    <div className="flex flex-col gap-sm">
      <div
        ref={ref}
        className="h-48 overflow-y-auto rounded-md border border-border bg-surface p-sm font-mono text-shin-sm"
      >
        {lines.map((line, index) => (
          <div key={line} className="shin-docs-log-row">
            {index + 1}: {line}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-sm">
        <Button
          type="button"
          density="compact"
          onClick={() => setLines((prev) => [...prev, `Line ${prev.length + 1}`])}
        >
          Append line
        </Button>
        <Button type="button" variant="outline" density="compact" onClick={() => scrollToBottom()}>
          Scroll to bottom
        </Button>
        <span className="text-shin-sm text-foreground-muted">
          {isAtBottom ? "At bottom" : "Paused (scrolled up)"}
        </span>
      </div>
    </div>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useStickToBottom",
  controls: {},
  snippet: () =>
    `const { ref, isAtBottom, scrollToBottom } = useStickToBottom();\n\nreturn <div ref={ref} className="overflow-y-auto">...</div>;`,
  render: () => <StickToBottomDemo />,
});

"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { useSelection } from "@punctul/primitives/state";
import { definePlayground } from "@/components/playground/define-playground";

const ITEMS = ["alpha", "beta", "gamma", "delta"];

function SelectionDemo() {
  const selection = useSelection<string>({ items: ITEMS });
  return (
    <div className="flex flex-col gap-sm">
      {ITEMS.map((item) => (
        <Button
          key={item}
          type="button"
          variant={selection.isSelected(item) ? "soft" : "outline"}
          density="compact"
          onClick={() => selection.toggle(item)}
        >
          {item}
        </Button>
      ))}
      <div className="flex items-center gap-xs">
        <Badge variant="soft">{selection.selected.size} selected</Badge>
        <Button
          type="button"
          variant="ghost"
          density="compact"
          onClick={() => selection.toggleAll(true)}
        >
          Select all
        </Button>
        <Button type="button" variant="ghost" density="compact" onClick={() => selection.clear()}>
          Clear
        </Button>
      </div>
    </div>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useSelection",
  controls: {},
  snippet: () =>
    `const { selected, toggle, toggleAll, clear } = useSelection({ items });\n\nreturn items.map((item) => (\n  <button key={item} onClick={() => toggle(item)}>{item}</button>\n));`,
  render: () => <SelectionDemo />,
});

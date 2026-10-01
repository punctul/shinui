"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Kbd } from "@punctul/core/kbd";
import { useRovingFocus } from "@punctul/primitives/a11y";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS } from "../demo-styles";

const DEMO_ITEMS = ["Profile", "Billing", "Team", "Security", "Integrations", "API Keys"];

interface UseRovingFocusPlaygroundProps {
  orientation: "horizontal" | "vertical";
  loop: boolean;
  itemCount: number;
  focusMode: "dom" | "virtual";
}

function RovingFocusDemo({
  orientation,
  loop,
  itemCount,
  focusMode,
}: UseRovingFocusPlaygroundProps) {
  const visibleItems = DEMO_ITEMS.slice(0, itemCount);

  const { getItemProps, focusedIndex } = useRovingFocus({
    itemCount: visibleItems.length,
    orientation,
    loop,
    focusMode,
  });

  return (
    <>
      <div className="flex items-center gap-sm">
        <Badge variant="solid">Active Index: {focusedIndex}</Badge>
        <Badge variant="outline">
          Key Navigation: {orientation === "horizontal" ? "Arrow Left / Right" : "Arrow Up / Down"}
        </Badge>
        <Badge variant={focusMode === "virtual" ? "soft" : "outline"}>focus: {focusMode}</Badge>
      </div>

      <div
        role="toolbar"
        aria-label="Roving navigation toolbar"
        className={`p-sm bg-surface rounded-lg border border-border flex gap-sm ${
          orientation === "horizontal" ? "flex-row flex-wrap items-center" : "flex-col w-48"
        }`}
      >
        {visibleItems.map((label, index) => {
          const itemProps = getItemProps(index);
          const isFocused = index === focusedIndex;

          return (
            <Button
              key={label}
              variant={isFocused ? "solid" : "ghost"}
              density="compact"
              {...itemProps}
              className={orientation === "vertical" ? "w-full justify-start" : undefined}
            >
              {label}
            </Button>
          );
        })}
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        Click any button, then use keyboard Arrow keys or <Kbd>Home</Kbd> / <Kbd>End</Kbd> to move
        roving tabIndex.
      </div>
    </>
  );
}

export const Playground = definePlayground<UseRovingFocusPlaygroundProps>({
  component: "useRovingFocus",
  inspectorTitle: "Hook Parameters",
  controls: {
    orientation: {
      demo: true,
      options: ["horizontal", "vertical"],
      default: "horizontal",
      description: "Keyboard arrow axis direction",
    },
    loop: {
      default: true,
      description: "Wrap to beginning when reaching the end",
    },
    itemCount: {
      min: 3,
      max: 6,
      step: 1,
      default: 5,
      description: "Number of toolbar items",
    },
    focusMode: {
      options: ["dom", "virtual"],
      default: "dom",
      description: "Move DOM focus or only the active roving index",
    },
  },
  snippet: (values) =>
    `import { useRovingFocus } from "@punctul/primitives/a11y";\n\nconst { getItemProps, focusedIndex } = useRovingFocus({\n  itemCount: ${values.itemCount},\n  orientation: "${values.orientation}",\n  loop: ${values.loop},\n  focusMode: "${values.focusMode}",\n});\n\n// Spread getItemProps(index) onto each button/item\n<button {...getItemProps(0)}>Item 0</button>`,
  render: (values) => (
    <RovingFocusDemo
      key={`${values.orientation}-${values.loop}-${values.itemCount}-${values.focusMode}`}
      {...values}
    />
  ),
});

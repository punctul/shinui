"use client";

import { Badge } from "@punctul/core/badge";
import { SplitPanes, type SplitPanesPane } from "@punctul/core/resizable";
import { definePlayground } from "@/components/playground/define-playground";

interface ResizablePlaygroundProps {
  orientation: "horizontal" | "vertical";
  resizePane: SplitPanesPane;
  stackBelow: "sm" | "md" | "lg";
  defaultSize: number;
}

export const Playground = definePlayground<ResizablePlaygroundProps>({
  component: "SplitPanes",
  module: "@punctul/core/resizable",
  controls: {
    orientation: {
      options: ["horizontal", "vertical"],
      default: "horizontal",
    },
    resizePane: {
      options: ["first", "second"],
      default: "first",
    },
    stackBelow: {
      options: ["sm", "md", "lg"],
      default: "sm",
    },
    defaultSize: {
      default: 220,
      min: 120,
      max: 320,
      step: 10,
    },
  },
  render: (values) => (
    <SplitPanes
      orientation={values.orientation}
      resizePane={values.resizePane}
      stackBelow={values.stackBelow}
      defaultSize={values.defaultSize}
      minSize={120}
      handleLabel="Resize panes"
      first={
        <div className="p-lg flex flex-col gap-xs">
          <span className="font-semibold text-shin-sm">Preview</span>
          <span className="text-shin-xs text-foreground-muted">Drag or focus + arrows</span>
        </div>
      }
      second={
        <div className="p-lg flex flex-col gap-xs">
          <span className="font-semibold text-shin-sm">Inspector</span>
          <Badge variant="soft" density="compact" className="w-fit">
            WAI-ARIA separator
          </Badge>
        </div>
      }
    />
  ),
});

"use client";

import { Badge } from "@punctul/core/badge";
import { useMeasure } from "@punctul/primitives/performance";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CHIP_CLASS } from "../demo-styles";

interface UseMeasurePlaygroundProps {
  minWidth: number;
  minHeight: number;
}

function MeasureDemo({ minWidth, minHeight }: UseMeasurePlaygroundProps) {
  const [ref, bounds] = useMeasure<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{
        minWidth,
        minHeight,
      }}
      className="p-xl rounded-lg border-2 border-dashed border-primary bg-surface-secondary/70 resize overflow-auto w-full flex flex-col justify-between shadow-xs transition-colors hover:border-primary/80"
    >
      <div>
        <div className="font-bold text-shin-md text-foreground flex items-center gap-sm mb-2xs">
          <span>📐 Resizable Element</span>
          <Badge variant="outline" density="ultra">
            ResizeObserver
          </Badge>
        </div>
        <div className="text-shin-sm text-foreground-muted">
          Drag the bottom-right corner handle to resize this container interactively.
        </div>
      </div>

      <div className="mt-xl pt-md border-t border-border flex flex-wrap gap-md text-shin-sm font-mono">
        <div className={DEMO_CHIP_CLASS}>
          Width: <strong className="text-primary">{Math.round(bounds.width)}px</strong>
        </div>
        <div className={DEMO_CHIP_CLASS}>
          Height: <strong className="text-primary">{Math.round(bounds.height)}px</strong>
        </div>
        <div className={`${DEMO_CHIP_CLASS} text-foreground-muted`}>
          Aspect: {(bounds.height > 0 ? bounds.width / bounds.height : 1).toFixed(2)}:1
        </div>
      </div>
    </div>
  );
}

export const Playground = definePlayground<UseMeasurePlaygroundProps>({
  component: "useMeasure",
  inspectorTitle: "Hook Parameters",
  controls: {
    minWidth: {
      min: 160,
      max: 320,
      step: 20,
      default: 220,
      description: "Minimum container boundary width",
    },
    minHeight: {
      min: 80,
      max: 200,
      step: 20,
      default: 120,
      description: "Minimum container boundary height",
    },
  },
  snippet: (_values) =>
    `import { useMeasure } from "@punctul/primitives/performance";\n\nconst [ref, bounds] = useMeasure<HTMLDivElement>();\n\n// Bounds update reactively via ResizeObserver\nconsole.log(bounds.width, bounds.height);`,
  render: (values) => <MeasureDemo key={`${values.minWidth}-${values.minHeight}`} {...values} />,
});

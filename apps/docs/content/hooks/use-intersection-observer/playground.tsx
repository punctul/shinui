"use client";

import { Badge } from "@punctul/core/badge";
import { useIntersectionObserver } from "@punctul/primitives/performance";
import { definePlayground } from "@/components/playground/define-playground";

interface UseIntersectionObserverPlaygroundProps {
  threshold: number;
  triggerOnce: boolean;
}

function IntersectionDemo({ threshold, triggerOnce }: UseIntersectionObserverPlaygroundProps) {
  const [ref, entry] = useIntersectionObserver<HTMLDivElement>({
    threshold,
    triggerOnce,
  });

  const isVisible = entry?.isIntersecting ?? false;
  const ratio = Math.round((entry?.intersectionRatio ?? 0) * 100);

  return (
    <>
      <div className="flex items-center justify-between text-shin-sm">
        <Badge variant={isVisible ? "soft" : "outline"} color={isVisible ? "success" : "primary"}>
          {isVisible ? `● In Viewport (>= ${Math.round(threshold * 100)}%)` : "○ Out of Viewport"}
        </Badge>
        <span className="font-mono text-foreground-muted">
          Ratio: <strong className="text-primary">{ratio}%</strong>
        </span>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: labeled demo scroll container, not a form fieldset */}
      <div
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard operable (WCAG 2.1.1)
        tabIndex={0}
        aria-label="Scrollable container to test intersection observer"
        className="h-48 overflow-y-auto rounded-lg border border-border p-lg bg-surface focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <div className="h-28 flex items-center justify-center text-shin-sm text-foreground-muted border-b border-dashed border-border/70 mb-lg">
          ↓ Scroll down to bring target box into view ↓
        </div>

        <div
          ref={ref}
          className={`p-xl rounded-lg text-center font-bold text-shin-md transition-all duration-slow ${
            isVisible
              ? "bg-primary text-primary-foreground shadow-md scale-102"
              : "bg-surface-secondary text-foreground-muted border border-border"
          }`}
        >
          {isVisible ? "🎯 Target Element In View!" : "Target Element (Keep Scrolling)"}
        </div>

        <div className="h-28 flex items-center justify-center text-shin-sm text-foreground-muted border-t border-dashed border-border/70 mt-lg">
          ↑ Scroll up to exit viewport ↑
        </div>
      </div>
    </>
  );
}

export const Playground = definePlayground<UseIntersectionObserverPlaygroundProps>({
  component: "useIntersectionObserver",
  inspectorTitle: "Hook Parameters",
  controls: {
    threshold: {
      min: 0,
      max: 1,
      step: 0.1,
      default: 0.5,
      description: "Percentage visibility required to trigger intersection (0.0 - 1.0)",
    },
    triggerOnce: {
      default: false,
      description: "Disconnect observer after first intersection",
    },
  },
  snippet: (values) =>
    `import { useIntersectionObserver } from "@punctul/primitives/performance";\n\nconst [ref, entry] = useIntersectionObserver({\n  threshold: ${values.threshold},\n  triggerOnce: ${values.triggerOnce},\n});\n\nconst isVisible = entry?.isIntersecting ?? false;`,
  render: (values) => (
    <IntersectionDemo key={`${values.threshold}-${values.triggerOnce}`} {...values} />
  ),
});

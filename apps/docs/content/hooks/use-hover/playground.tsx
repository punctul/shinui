"use client";

import { Badge } from "@punctul/core/badge";
import { useHover } from "@punctul/primitives/performance";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";

interface UseHoverPlaygroundProps {
  enterDelay: number;
  leaveDelay: number;
}

function HoverDemo({ enterDelay, leaveDelay }: UseHoverPlaygroundProps) {
  const [ref, isHovered] = useHover<HTMLDivElement>({
    enterDelay,
    leaveDelay,
  });

  return (
    <>
      <div
        ref={ref}
        className={`w-full p-2xl rounded-lg border transition-all duration-slow text-center cursor-pointer select-none ${
          isHovered
            ? "bg-primary text-primary-foreground border-primary shadow-lg scale-102"
            : "bg-surface-secondary text-foreground border-border hover:border-primary/50"
        }`}
      >
        <div className="font-bold text-shin-xl mb-2xs">
          {isHovered ? "🎯 Hover State Active!" : "Hover Over This Card"}
        </div>
        <div
          className={`text-shin-sm ${isHovered ? "text-primary-foreground" : "text-foreground-muted"}`}
        >
          Pointer enter delay: {enterDelay}ms | Leave delay: {leaveDelay}ms
        </div>
      </div>

      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Hover State</Eyebrow>
        <Badge variant={isHovered ? "solid" : "soft"}>
          isHovered: {isHovered ? "TRUE" : "FALSE"}
        </Badge>
      </div>
    </>
  );
}

export const Playground = definePlayground<UseHoverPlaygroundProps>({
  component: "useHover",
  inspectorTitle: "Hook Parameters",
  controls: {
    enterDelay: {
      min: 0,
      max: 1000,
      step: 100,
      default: 0,
      description: "Debounce delay before hover state activates",
    },
    leaveDelay: {
      min: 0,
      max: 1000,
      step: 100,
      default: 200,
      description: "Grace period before hover state resets",
    },
  },
  snippet: (values) =>
    `import { useHover } from "@punctul/primitives/performance";\n\nconst [ref, isHovered] = useHover<HTMLDivElement>({\n  enterDelay: ${values.enterDelay},\n  leaveDelay: ${values.leaveDelay},\n});\n\nreturn <div ref={ref}>{isHovered ? "Hovered" : "Default"}</div>;`,
  render: (values) => <HoverDemo key={`${values.enterDelay}-${values.leaveDelay}`} {...values} />,
});

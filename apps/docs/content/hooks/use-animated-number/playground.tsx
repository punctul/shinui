"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useAnimatedNumber } from "@punctul/primitives/motion";
import { useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface UseAnimatedNumberPlaygroundProps {
  initialTarget: number;
  durationMs: number;
}

function AnimatedNumberDemo({ initialTarget, durationMs }: UseAnimatedNumberPlaygroundProps) {
  const [target, setTarget] = useState(initialTarget);
  const animatedValue = useAnimatedNumber(target, { durationMs });

  const rounded = Math.round(animatedValue);
  const isSettled = rounded === target;

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Animated Numeric Value</Eyebrow>
        <div className="text-shin-9xl font-black font-mono tracking-shin-tight text-primary select-none">
          {rounded.toLocaleString()}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-xs">
        <Button
          variant="outline"
          density="compact"
          onClick={() => setTarget((t) => Math.max(0, t - 250))}
        >
          - 250
        </Button>
        <Button variant="outline" density="compact" onClick={() => setTarget((t) => t + 250)}>
          + 250
        </Button>
        <Button variant="outline" density="compact" onClick={() => setTarget(1337)}>
          1,337
        </Button>
        <Button variant="outline" density="compact" onClick={() => setTarget(5000)}>
          5,000
        </Button>
        <Button
          variant="outline"
          density="compact"
          onClick={() => setTarget(Math.floor(Math.random() * 9000) + 1000)}
        >
          🎲 Random
        </Button>
      </div>

      <div className="flex items-center gap-sm text-shin-sm">
        <Badge variant={isSettled ? "soft" : "solid"} color={isSettled ? "primary" : "accent"}>
          {isSettled ? "Settled" : "Tweening..."}
        </Badge>
        <Badge variant="outline">Target: {target.toLocaleString()}</Badge>
        <Badge variant="outline">Duration: {durationMs}ms</Badge>
      </div>

      <DemoCaption>
        Interpolates smoothly with an ease-out tween on RAF and respects{" "}
        <InlineCode>prefers-reduced-motion</InlineCode>.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseAnimatedNumberPlaygroundProps>({
  component: "useAnimatedNumber",
  inspectorTitle: "Hook Parameters",
  controls: {
    initialTarget: {
      min: 0,
      max: 10000,
      step: 250,
      default: 1500,
      description: "Target number to animate toward",
    },
    durationMs: {
      min: 100,
      max: 2000,
      step: 100,
      default: 400,
      description: "Interpolation duration in milliseconds",
    },
  },
  snippet: (values) =>
    `import { useAnimatedNumber } from "@punctul/primitives/motion";\n\nconst displayValue = useAnimatedNumber(${values.initialTarget}, {\n  durationMs: ${values.durationMs},\n});\n\nreturn <span>{Math.round(displayValue)}</span>;`,
  render: (values) => (
    <AnimatedNumberDemo key={`${values.initialTarget}-${values.durationMs}`} {...values} />
  ),
});

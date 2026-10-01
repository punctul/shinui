"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { useControllableState } from "@punctul/primitives/state";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";

interface UseControllableStatePlaygroundProps {
  isControlled: boolean;
  defaultValue: number;
  step: number;
}

function ControllableStateDemo({
  isControlled,
  defaultValue,
  step,
}: UseControllableStatePlaygroundProps) {
  // Parent state if controlled
  const [parentState, setParentState] = useState<number>(defaultValue);

  const [value, setValue] = useControllableState<number>({
    value: isControlled ? parentState : undefined,
    defaultValue,
    isControlled,
    onChange: (next) => {
      if (isControlled) {
        setParentState(next);
      }
    },
  });

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Badge variant={isControlled ? "solid" : "outline"} color="accent">
          Mode:{" "}
          {isControlled ? `Controlled (Parent: ${parentState})` : "Uncontrolled (Internal State)"}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-md">
        <Button variant="outline" density="ultra" onClick={() => setValue((c) => (c ?? 0) - step)}>
          - {step}
        </Button>
        <div className="text-shin-6xl font-black font-mono text-primary">{value}</div>
        <Button variant="outline" density="ultra" onClick={() => setValue((c) => (c ?? 0) + step)}>
          + {step}
        </Button>
      </div>
    </>
  );
}

export const Playground = definePlayground<UseControllableStatePlaygroundProps>({
  component: "useControllableState",
  inspectorTitle: "Hook Parameters",
  controls: {
    isControlled: {
      default: false,
      description: "Pass value prop to test controlled vs uncontrolled mode",
    },
    defaultValue: {
      min: 0,
      max: 100,
      step: 5,
      default: 10,
      description: "Fallback initial value for uncontrolled state",
    },
    step: {
      min: 1,
      max: 10,
      step: 1,
      default: 1,
      description: "Delta added or subtracted per click",
    },
  },
  snippet: (values) =>
    values.isControlled
      ? `import { useControllableState } from "@punctul/primitives/state";\n\n// Controlled mode (parent owns state)\nconst [count, setCount] = useState(${values.defaultValue});\n\nconst [value, setValue] = useControllableState({\n  value: count,\n  isControlled: true,\n  onChange: setCount,\n});`
      : `import { useControllableState } from "@punctul/primitives/state";\n\n// Uncontrolled mode (self-contained)\nconst [value, setValue] = useControllableState({\n  defaultValue: ${values.defaultValue},\n});`,
  render: (values) => (
    <ControllableStateDemo
      key={`${values.isControlled}-${values.defaultValue}-${values.step}`}
      {...values}
    />
  ),
});

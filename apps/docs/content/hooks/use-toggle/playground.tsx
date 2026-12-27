"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useToggle } from "@punctul/primitives/state";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface UseTogglePlaygroundProps {
  initialValue: boolean;
}

function ToggleDemo({ initialValue }: UseTogglePlaygroundProps) {
  const [on, toggle] = useToggle(initialValue);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <div className="flex items-center gap-md">
          <Button variant={on ? "solid" : "outline"} onClick={() => toggle()}>
            {on ? "Turn Off" : "Turn On"}
          </Button>

          <Badge
            variant={on ? "solid" : "soft"}
            color={on ? "primary" : "neutral"}
            className="text-shin-md font-mono font-bold"
          >
            {on ? "● STATE: TRUE" : "○ STATE: FALSE"}
          </Badge>
        </div>
      </div>

      <DemoCaption>
        <InlineCode>useToggle</InlineCode> manages boolean state transitions with memoized{" "}
        <InlineCode>toggle</InlineCode> and <InlineCode>set</InlineCode> actions.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseTogglePlaygroundProps>({
  component: "useToggle",
  inspectorTitle: "Hook Parameters",
  controls: {
    initialValue: {
      default: false,
      description: "Starting boolean state",
    },
  },
  snippet: (values) =>
    `import { useToggle } from "@punctul/primitives/state";\n\nconst [on, toggle, set] = useToggle(${values.initialValue});\n\n// Toggle between true/false\ntoggle();\n\n// Or force a specific state\nset(true);`,
  render: (values) => <ToggleDemo key={String(values.initialValue)} {...values} />,
});

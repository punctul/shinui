"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

function IsomorphicLayoutEffectDemo() {
  const [measured, setMeasured] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setMeasured(true);
  }, []);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Layout Effect</Eyebrow>
        <Badge variant="soft" color={measured ? "success" : "accent"}>
          {measured ? "● LAYOUT EFFECT RAN" : "○ WAITING FOR CLIENT"}
        </Badge>
      </div>

      <DemoCaption>
        On the client this runs as <InlineCode>useLayoutEffect</InlineCode> before paint; during
        server rendering it falls back to <InlineCode>useEffect</InlineCode> so React does not warn
        about layout effects on the server.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useIsomorphicLayoutEffect",
  inspectorTitle: "Hook Telemetry",
  controls: {},
  snippet: () =>
    `import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";\nimport { useRef } from "react";\n\nconst ref = useRef<HTMLDivElement>(null);\n\nuseIsomorphicLayoutEffect(() => {\n  // Measure synchronously on the client, skip the warning on the server.\n  console.log(ref.current?.getBoundingClientRect());\n}, []);`,
  render: () => <IsomorphicLayoutEffectDemo />,
});

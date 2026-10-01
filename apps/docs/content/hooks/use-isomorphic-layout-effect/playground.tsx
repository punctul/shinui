"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS, DEMO_LABEL_CLASS, DEMO_ROW_CLASS } from "../demo-styles";

function IsomorphicLayoutEffectDemo() {
  const [measured, setMeasured] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setMeasured(true);
  }, []);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <span className={DEMO_LABEL_CLASS}>Layout Effect</span>
        <Badge variant="soft" color={measured ? "success" : "accent"}>
          {measured ? "● LAYOUT EFFECT RAN" : "○ WAITING FOR CLIENT"}
        </Badge>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        On the client this runs as <InlineCode>useLayoutEffect</InlineCode> before paint; during
        server rendering it falls back to <InlineCode>useEffect</InlineCode> so React does not warn
        about layout effects on the server.
      </div>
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

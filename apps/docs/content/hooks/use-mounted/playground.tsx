"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import { useMounted } from "@punctul/primitives/sensors";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

function MountedDemo() {
  const isMounted = useMounted();

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Hydration State</Eyebrow>
        <Badge variant="soft" color={isMounted ? "success" : "warning"} className="text-shin-lg">
          {isMounted ? "● MOUNTED" : "○ SERVER / HYDRATING"}
        </Badge>
      </div>

      <DemoCaption>
        <InlineCode>useMounted</InlineCode> is backed by{" "}
        <InlineCode>useSyncExternalStore</InlineCode>: the server snapshot is{" "}
        <InlineCode>false</InlineCode>, so dates and locales can render deterministically before
        hydration switches them to client values.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useMounted",
  inspectorTitle: "Hook Telemetry",
  controls: {},
  snippet: () =>
    `import { useMounted } from "@punctul/primitives/sensors";\n\nconst mounted = useMounted();\nconst today = mounted ? new Date() : undefined;\n\nreturn <time dateTime={today?.toISOString()}>{today?.toLocaleDateString() ?? "Loading…"}</time>;`,
  render: () => <MountedDemo />,
});

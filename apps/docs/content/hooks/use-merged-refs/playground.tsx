"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { InlineCode } from "@punctul/core/typography";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useCallback, useRef, useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface UseMergedRefsPlaygroundProps {
  trackWidth: boolean;
}

function MergedRefsDemo({ trackWidth }: UseMergedRefsPlaygroundProps) {
  const objectRef = useRef<HTMLDivElement>(null);
  const [summary, setSummary] = useState("detached");
  const [renders, setRenders] = useState(0);

  const observeRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) {
        setSummary("detached");
        return;
      }
      const width = trackWidth ? ` · ${Math.round(node.getBoundingClientRect().width)}px` : "";
      setSummary(`${node.tagName} · objectRef ${objectRef.current === node ? "✓" : "✗"}${width}`);
    },
    [trackWidth],
  );

  const mergedRef = useMergedRefs<HTMLDivElement>(objectRef, observeRef);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Stable Merged Ref</Eyebrow>
        <Badge variant="outline">{summary}</Badge>
        <Badge variant="soft">renders: {renders}</Badge>
      </div>

      <div
        ref={mergedRef}
        className="w-full h-24 rounded-lg border border-dashed border-border bg-surface-secondary/30 flex items-center justify-center text-shin-sm text-foreground-muted"
      >
        Merged ref target
      </div>

      <div className="flex items-center gap-sm">
        <Button variant="outline" density="compact" onClick={() => setRenders((prev) => prev + 1)}>
          Force re-render
        </Button>
      </div>

      <DemoCaption>
        <InlineCode>useMergedRefs</InlineCode> returns one callback whose identity never changes, so
        React attaches the DOM node once instead of detaching/re-attaching on every render.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseMergedRefsPlaygroundProps>({
  component: "useMergedRefs",
  inspectorTitle: "Hook Parameters",
  controls: {
    trackWidth: {
      default: true,
      description: "Read the merged node's measured width in the readout",
    },
  },
  snippet: (values) =>
    `import { useMergedRefs } from "@punctul/primitives/performance";\nimport { useRef } from "react";\n\nconst objectRef = useRef<HTMLDivElement>(null);\nconst inspectRef = (node: HTMLDivElement | null) => {\n  console.log(node?.tagName);\n};\n\nconst mergedRef = useMergedRefs<HTMLDivElement>(objectRef, inspectRef);\n\nreturn <div ref={mergedRef}>Merged ref target</div>;\n\n// trackWidth: ${values.trackWidth}`,
  render: (values) => <MergedRefsDemo key={String(values.trackWidth)} {...values} />,
});

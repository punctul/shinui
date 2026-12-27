"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface UseMediaQueryPlaygroundProps {
  query:
    | "(min-width: 768px)"
    | "(min-width: 1024px)"
    | "(prefers-color-scheme: dark)"
    | "(prefers-reduced-motion: reduce)";
}

function MediaQueryDemo({ query }: UseMediaQueryPlaygroundProps) {
  const matches = useMediaQuery(query);

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Evaluated CSS Query</Eyebrow>
        <InlineCode className="text-shin-md font-bold">{query}</InlineCode>
      </div>

      <div className="flex items-center gap-md">
        <Badge
          variant="soft"
          color={matches ? "success" : "danger"}
          className="text-shin-md px-md py-xs font-bold"
        >
          {matches ? "● MATCHED: TRUE" : "○ MATCHED: FALSE"}
        </Badge>
      </div>

      <DemoCaption>
        Resize your browser window or toggle OS dark mode preferences to observe real-time
        evaluation with zero hydration mismatch.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseMediaQueryPlaygroundProps>({
  component: "useMediaQuery",
  inspectorTitle: "Hook Parameters",
  controls: {
    query: {
      options: [
        "(min-width: 768px)",
        "(min-width: 1024px)",
        "(prefers-color-scheme: dark)",
        "(prefers-reduced-motion: reduce)",
      ],
      default: "(min-width: 768px)",
      description: "Standard CSS media feature to evaluate",
    },
  },
  snippet: (values) =>
    `import { useMediaQuery } from "@punctul/primitives/sensors";\n\n// Evaluates reactively via useSyncExternalStore\nconst matches = useMediaQuery("${values.query}");`,
  render: (values) => <MediaQueryDemo key={values.query} {...values} />,
});

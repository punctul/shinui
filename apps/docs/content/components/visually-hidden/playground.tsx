"use client";

import { Button } from "@punctul/core/button";
import { Text } from "@punctul/core/typography";
import { VisuallyHidden } from "@punctul/core/visually-hidden";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface VisuallyHiddenPlaygroundProps {
  live: "polite" | "assertive";
  atomic: boolean;
  text: string;
}

function VisuallyHiddenDemo({ live, atomic, text }: VisuallyHiddenPlaygroundProps) {
  const [count, setCount] = useState(0);
  const message = `${text} (${count})`;

  return (
    <div className="flex flex-col items-start gap-sm">
      <VisuallyHidden live={live} atomic={atomic}>
        {message}
      </VisuallyHidden>
      <Text variant="caption">Screen readers announce: {message}</Text>
      <Button variant="outline" onClick={() => setCount((value) => value + 1)}>
        Announce selection
      </Button>
    </div>
  );
}

export const Playground = definePlayground<VisuallyHiddenPlaygroundProps>({
  component: "VisuallyHidden",
  module: "@punctul/core/visually-hidden",
  controls: {
    live: {
      options: ["polite", "assertive"],
      default: "polite",
      demo: true,
      description: "Live-region politeness used by the demo",
    },
    atomic: {
      default: false,
    },
    text: {
      default: "Selected 3 shapes",
      demo: true,
    },
  },
  snippet: (values) => `<VisuallyHidden${values.live ? ` live="${values.live}"` : ""}${
    values.atomic ? " atomic" : ""
  }>
  ${values.text}
</VisuallyHidden>`,
  render: (values) => <VisuallyHiddenDemo {...values} />,
});

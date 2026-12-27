"use client";

import { Input } from "@punctul/core/input";
import { Separator } from "@punctul/core/separator";
import { Text } from "@punctul/core/typography";
import { useDebounce } from "@punctul/primitives/performance";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DemoPanel } from "../demo-ui";

interface UseDebouncePlaygroundProps {
  delay: number;
  placeholder: string;
}

function DebounceDemo({ delay, placeholder }: UseDebouncePlaygroundProps) {
  const [text, setText] = useState("");
  const debouncedText = useDebounce(text, delay);

  const isPending = text !== debouncedText;

  return (
    <>
      <Input
        id="debounce-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        label={`Type something (${delay}ms debounce delay):`}
      />

      <DemoPanel>
        <div className="flex items-center justify-between">
          <Text as="span" variant="caption" color="muted">
            Immediate (Raw):
          </Text>
          <Text
            as="span"
            variant="caption"
            color="default"
            weight="semibold"
            truncate
            className="font-mono"
          >
            {text || "(empty)"}
          </Text>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <Text as="span" variant="caption" color="muted" className="flex items-center gap-xs">
            Debounced Value:
            {isPending && (
              <span className="inline-block size-2 rounded-full bg-warning animate-pulse" />
            )}
          </Text>
          <Text
            as="span"
            variant="caption"
            color="primary"
            weight="semibold"
            truncate
            className="font-mono"
          >
            {debouncedText || "(waiting for input...)"}
          </Text>
        </div>
      </DemoPanel>
    </>
  );
}

export const Playground = definePlayground<UseDebouncePlaygroundProps>({
  component: "useDebounce",
  inspectorTitle: "Hook Parameters",
  controls: {
    delay: {
      min: 100,
      max: 2000,
      step: 100,
      default: 500,
      description: "Milliseconds to wait before value update triggers",
    },
    placeholder: {
      default: "Type fast to observe debounce...",
    },
  },
  snippet: (values) =>
    `import { useDebounce } from "@punctul/primitives/performance";\nimport { useState } from "react";\n\nconst [text, setText] = useState("");\n// Only updates after ${values.delay}ms of inactivity\nconst debouncedText = useDebounce(text, ${values.delay});`,
  render: (values) => <DebounceDemo {...values} />,
});

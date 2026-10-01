"use client";

import { Input } from "@punctul/core/input";
import { useDebounce } from "@punctul/primitives/performance";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_PANEL_CLASS, DEMO_PANEL_FOOTER_CLASS } from "../demo-styles";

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

      <div className={DEMO_PANEL_CLASS}>
        <div className="flex items-center justify-between">
          <span className="text-foreground-muted">Immediate (Raw):</span>
          <strong className="font-mono text-foreground truncate">{text || "(empty)"}</strong>
        </div>

        <div className={DEMO_PANEL_FOOTER_CLASS}>
          <span className="text-foreground-muted flex items-center gap-xs">
            Debounced Value:
            {isPending && (
              <span className="inline-block w-2 h-2 rounded-full bg-warning animate-pulse" />
            )}
          </span>
          <strong className="font-mono text-primary truncate">
            {debouncedText || "(waiting for input...)"}
          </strong>
        </div>
      </div>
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

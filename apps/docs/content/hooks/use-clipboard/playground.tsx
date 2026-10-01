"use client";

import { Button } from "@punctul/core/button";
import { Input } from "@punctul/core/input";
import { useClipboard } from "@punctul/primitives/a11y";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface UseClipboardPlaygroundProps {
  timeout: number;
  initialText: string;
}

function ClipboardDemo({ timeout, initialText }: UseClipboardPlaygroundProps) {
  const { copy, hasCopied } = useClipboard({ timeout });
  const [text, setText] = useState(initialText);

  return (
    <div className="flex gap-xs w-full">
      <Input aria-label="Text to copy" value={text} onChange={(e) => setText(e.target.value)} />
      <Button
        onClick={() => copy(text)}
        variant={hasCopied ? "solid" : "outline"}
        iconOnly
        aria-label={hasCopied ? "Copied to clipboard" : "Copy to clipboard"}
      >
        {hasCopied ? <Check /> : <Copy />}
      </Button>
    </div>
  );
}

export const Playground = definePlayground<UseClipboardPlaygroundProps>({
  component: "useClipboard",
  inspectorTitle: "Hook Parameters",
  controls: {
    timeout: {
      min: 500,
      max: 5000,
      step: 500,
      default: 2000,
      description: "Duration before hasCopied reverts to false",
    },
    initialText: {
      default: "npx shinui add button modal",
      description: "Default text inside copy field",
    },
  },
  snippet: (values) =>
    `import { useClipboard } from "@punctul/primitives/a11y";\n\nconst { copy, hasCopied } = useClipboard({\n  timeout: ${values.timeout},\n});\n\n// Trigger clipboard copy action\nawait copy("${values.initialText}");`,
  render: (values) => <ClipboardDemo key={`${values.timeout}-${values.initialText}`} {...values} />,
});

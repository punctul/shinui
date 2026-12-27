"use client";

import { CodeBlock, type CodeBlockDensity, type CodeBlockVariant } from "@punctul/core/codeblock";
import { definePlayground } from "@/components/playground/define-playground";

interface CodeBlockPlaygroundProps {
  variant: CodeBlockVariant;
  density: CodeBlockDensity;
  language: string;
  filename: string;
  showLineNumbers: boolean;
  copyable: boolean;
  highlightLines: "none" | "2-5" | "8-10";
  maxHeight: number;
}

const SAMPLE_CODE = `import { Button } from "@punctul/core/button";

export function Hero() {
  return (
    <Button variant="solid" density="default">
      Get Started
    </Button>
  );
}`;

export const Playground = definePlayground<CodeBlockPlaygroundProps>({
  component: "CodeBlock",
  controls: {
    variant: {
      demo: true,
      options: ["terminal", "file", "ghost"],
      default: "file",
      description: "Visual chrome and framing style",
    },
    density: {
      demo: true,
      options: ["compact", "default", "ultra"],
      default: "compact",
      description: "Padding and font size scale",
    },
    language: {
      options: ["tsx", "bash", "css", "json"],
      default: "tsx",
      description: "Syntax highlighting language grammar",
    },
    filename: {
      default: "Hero.tsx",
      description: "Title or file tab name",
    },
    showLineNumbers: {
      demo: true,
      default: true,
      description: "Render gutter line numbers",
    },
    copyable: {
      default: true,
      description: "Display top-right clipboard copy button",
    },
    highlightLines: {
      demo: true,
      options: ["none", "2-5", "8-10"],
      default: "none",
      description: "Line ranges highlighted with an accent background",
    },
    maxHeight: {
      min: 0,
      max: 400,
      step: 40,
      default: 0,
      description: "Scrollable max height in px (0 disables)",
    },
  },
  snippet: (values) => `<CodeBlock
  code={codeSnippet}
  language="${values.language}"
  variant="${values.variant}"
  density="${values.density}"
  filename="${values.filename}"${values.showLineNumbers ? "\n  showLineNumbers" : ""}${values.copyable ? "\n  copyable" : ""}${values.highlightLines !== "none" ? `\n  highlightLines={[${values.highlightLines === "2-5" ? "2, 3, 4, 5" : "8, 9, 10"}]}` : ""}${values.maxHeight > 0 ? `\n  maxHeight={${values.maxHeight}}` : ""}
/>`,
  render: (values) => (
    <CodeBlock
      code={SAMPLE_CODE}
      language={values.language}
      variant={values.variant}
      density={values.density}
      filename={values.filename}
      showLineNumbers={values.showLineNumbers}
      copyable={values.copyable}
      {...(values.highlightLines !== "none"
        ? {
            highlightLines: values.highlightLines === "2-5" ? [2, 3, 4, 5] : [8, 9, 10],
          }
        : {})}
      {...(values.maxHeight > 0 ? { maxHeight: values.maxHeight } : {})}
    />
  ),
});

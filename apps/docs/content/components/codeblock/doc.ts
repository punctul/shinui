import type { DocItem } from "../../types";

export const doc = {
  slug: "codeblock",
  title: "CodeBlock",
  description:
    "Syntax-highlighted code block with an internal micro-lexer, line numbers, terminal dots, and a copy action.",
  rsc: true,
  npmImport:
    'import { CodeBlock } from "@punctul/core/codeblock";\nimport { CopyButton } from "@punctul/core/codeblock/copy";',
  props: [
    {
      component: "CodeBlock",
      name: "code",
      type: "string",
      description: "Raw source code string to highlight (children are rendered as a fallback)",
    },
    {
      component: "CodeBlock",
      name: "language",
      type: "string",
      defaultValue: "'tsx'",
      description: "Programming language identifier for syntax grammar",
    },
    {
      component: "CodeBlock",
      name: "variant",
      type: "'terminal' | 'file' | 'ghost'",
      defaultValue: "'file'",
      description: "Chrome and background style (terminal dots, file tab, or ghost bare block)",
    },
    {
      component: "CodeBlock",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'compact'",
      description: "Padding and font size density",
    },
    {
      component: "CodeBlock",
      name: "showLineNumbers",
      type: "boolean",
      defaultValue: "false",
      description: "Displays numbered line column on left side",
    },
    {
      component: "CodeBlock",
      name: "highlightLines",
      type: "number[]",
      defaultValue: "[]",
      description: "Array of line numbers highlighted with distinct accent",
    },
    {
      component: "CodeBlock",
      name: "copyable",
      type: "boolean",
      defaultValue: "true",
      description: "Displays copy button in top right corner",
    },
    {
      component: "CodeBlock",
      name: "filename",
      type: "string",
      description: "File name or title displayed in the header tab",
    },
    {
      component: "CodeBlock",
      name: "trustedHtml",
      type: "string",
      description:
        "Pre-highlighted, TRUSTED HTML markup injected via dangerouslySetInnerHTML; never pass raw user input. Used instead of the internal micro-lexer",
    },
    {
      component: "CodeBlock",
      name: "maxHeight",
      type: "number | string",
      description: "Caps the code viewport height and turns it into a scroll area",
    },
    {
      component: "CodeBlock",
      name: "copyText",
      type: "string",
      description: "Plain text copied to the clipboard for `trustedHtml`-only blocks",
    },
    {
      component: "CopyButton",
      name: "text",
      type: "string",
      required: true,
      description: "Source string copied to the clipboard",
    },
    {
      component: "CopyButton",
      name: "timeout",
      type: "number",
      defaultValue: "2000",
      description: "Milliseconds the copied state stays visible",
    },
    {
      component: "CopyButton",
      name: "label",
      type: "string",
      defaultValue: "'Copy code'",
      description: "Accessible label of the idle button",
    },
    {
      component: "CopyButton",
      name: "copiedLabel",
      type: "string",
      defaultValue: "'Copied'",
      description: "Accessible label shown after a successful copy",
    },
    {
      component: "CopyButton",
      name: "errorLabel",
      type: "string",
      defaultValue: "'Copy failed'",
      description:
        "Accessible label announced when the clipboard write is rejected (also surfaced in a hidden live region)",
    },
    {
      component: "CopyButton",
      name: "color",
      type: "ShinColorProp",
      description: "Semantic intent token or custom CSS color for the copy button",
    },
    {
      component: "CopyButton",
      name: "variant",
      type: "'solid' | 'soft' | 'outline' | 'ghost'",
      defaultValue: "'outline'",
      description: "Visual skin forwarded to the underlying Button",
    },
    {
      component: "CopyButton",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'ultra'",
      description: "Control density forwarded to the underlying Button",
    },
    {
      component: "highlightCode",
      name: "code",
      type: "string",
      description:
        "Runs the internal micro-lexer and returns highlighted HTML lines (theme via shin-code-* CSS custom properties)",
    },
    {
      component: "highlightLine",
      name: "line",
      type: "string",
      description:
        "Highlights a single line of code; used internally by the full-block highlighter",
    },
  ],
} satisfies DocItem;

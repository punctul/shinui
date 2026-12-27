// Self-package specifier: keeps this server bundle free of the client island
// (the build marks it external and the consumer resolves the client boundary).
import { CopyButton } from "@punctul/core/codeblock/copy";
import { getNodeText } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import type { Ref } from "react";
import { highlightCode } from "./micro-highlighter";
import type { CodeBlockProps } from "./types";

function decodeBasicHtmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * ShinUI CodeBlock (Server Component - 0 KB JS core).
 * High-performance code presentation with line numbers, syntax highlighting,
 * and optional interactive clipboard copy.
 */
export function CodeBlock({
  code,
  language = "tsx",
  filename,
  variant = "file",
  density = "compact",
  showLineNumbers = false,
  highlightLines = [],
  copyable = true,
  trustedHtml: highlightedHtml,
  copyText: copyTextProp,
  maxHeight,
  className,
  children,
  ref,
  ...props
}: CodeBlockProps & { ref?: Ref<HTMLDivElement> }) {
  // Extract raw text for copying. Explicit `copyText` always wins; for
  // `trustedHtml`-only blocks strip markup and decode basic HTML entities.
  const rawCode = code ?? (typeof children === "string" ? children : getNodeText(children));
  const copyText =
    copyTextProp ??
    (rawCode ||
      (highlightedHtml ? decodeBasicHtmlEntities(highlightedHtml.replace(/<[^>]*>/g, "")) : ""));

  const lines = highlightedHtml ? null : highlightCode(rawCode);

  return (
    <div
      ref={ref}
      className={cn("shin-codeblock", className)}
      data-variant={variant}
      data-density={density}
      data-language={language}
      {...props}
    >
      {/* Header bar (omitted in ghost variant) */}
      {variant !== "ghost" && (
        <div className="shin-codeblock-header">
          {variant === "terminal" ? (
            <div className="shin-codeblock-terminal-left">
              <span className="shin-terminal-dot" data-color="red" aria-hidden="true" />
              <span className="shin-terminal-dot" data-color="yellow" aria-hidden="true" />
              <span className="shin-terminal-dot" data-color="green" aria-hidden="true" />
              <span className="shin-codeblock-title">{filename ?? "terminal"}</span>
            </div>
          ) : (
            <div className="shin-codeblock-tab">
              <span className="shin-codeblock-filename">{filename ?? language}</span>
            </div>
          )}

          {copyable && copyText && <CopyButton text={copyText} />}
        </div>
      )}

      {/* Code viewport — focusable so keyboards can scroll overflowing code */}
      <pre
        className="shin-codeblock-pre"
        data-line-numbers={showLineNumbers ? "true" : undefined}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code region needs keyboard access (WCAG 2.1.1)
        tabIndex={0}
        style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined}
      >
        {variant === "ghost" && copyable && copyText && (
          <span className="shin-codeblock-ghost-copy">
            <CopyButton text={copyText} />
          </span>
        )}

        <code>
          {highlightedHtml ? (
            <span
              className="shin-codeblock-raw-html"
              /* biome-ignore lint/security/noDangerouslySetInnerHtml: trustedHtml prop is an explicit trusted boundary */
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
          ) : (
            lines?.map((lineHtml, index) => {
              const lineNum = index + 1;
              const isHighlighted = highlightLines.includes(lineNum);
              return (
                <span
                  key={`line-${lineNum}`}
                  className="shin-codeblock-line"
                  data-highlighted={isHighlighted ? "true" : undefined}
                  data-line-number={lineNum}
                  /* biome-ignore lint/security/noDangerouslySetInnerHtml: micro-highlighter tokenized line */
                  dangerouslySetInnerHTML={{ __html: lineHtml }}
                />
              );
            })
          )}
        </code>
      </pre>
    </div>
  );
}

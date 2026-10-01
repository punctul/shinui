import { cn } from "@punctul/shared/style";
import type { BlockquoteProps } from "./types";

/**
 * ShinUI Blockquote (Pure Server Component - 0 KB JS client).
 * Typographic quote callout with primary accent left border and author citation.
 */
export function Blockquote({ author, cite, className, children, ...props }: BlockquoteProps) {
  return (
    <blockquote cite={cite} className={cn("shin-blockquote", className)} {...props}>
      {children}
      {author && (
        <footer className="shin-blockquote-footer">
          <cite>— {author}</cite>
        </footer>
      )}
    </blockquote>
  );
}

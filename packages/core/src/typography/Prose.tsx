import { cn } from "@punctul/shared/style";
import type { ProseProps } from "./types";

/**
 * ShinUI Prose (Pure Server Component - 0 KB JS client).
 * Typographic rhythm wrapper for Markdown and rich CMS body content.
 */
export function Prose({ size = "default", className, children, ...props }: ProseProps) {
  return (
    <div className={cn("shin-prose", className)} data-size={size} {...props}>
      {children}
    </div>
  );
}

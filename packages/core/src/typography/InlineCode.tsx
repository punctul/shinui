import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { InlineCodeProps } from "./types";

/**
 * ShinUI InlineCode (Pure Server Component - 0 KB JS client).
 * Monospace inline code badge for code variables and terminal commands.
 * Supports the Intent Color Channel via the `color` prop (CSP-safe, 0 KB overhead).
 */
export function InlineCode({ className, color, style, children, ...props }: InlineCodeProps) {
  const colorProps = getColorProps(color, style);

  return (
    <code className={cn("shin-inline-code", className)} {...colorProps} {...props}>
      {children}
    </code>
  );
}

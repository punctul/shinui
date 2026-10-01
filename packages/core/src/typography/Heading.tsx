import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { HeadingProps } from "./types";

/**
 * ShinUI Heading (Pure Server Component - 0 KB JS client).
 * Semantic h1-h6 tags with native CSS text-wrap: balance and typography scales.
 */
export function Heading({
  level = 1,
  size,
  balance = true,
  gradient = false,
  anchor = false,
  color,
  className,
  children,
  style,
  id,
  ...props
}: HeadingProps) {
  const safeLevel = Math.min(6, Math.max(1, Math.trunc(level))) as 1 | 2 | 3 | 4 | 5 | 6;
  const Tag = `h${safeLevel}` as const;
  const visualSize = size ?? `h${safeLevel}`;
  const colorProps = getColorProps(color, style);

  return (
    <Tag
      id={id}
      className={cn("shin-heading", className)}
      data-size={visualSize}
      data-level={safeLevel}
      data-balance={balance ? "true" : undefined}
      data-gradient={gradient ? "true" : undefined}
      data-anchor={anchor && id ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      {anchor && id ? (
        <>
          <a
            href={`#${id}`}
            className="shin-heading-anchor"
            aria-label={
              typeof children === "string" ? `Link to ${children}` : "Link to this section"
            }
          >
            #
          </a>
          {children}
        </>
      ) : (
        children
      )}
    </Tag>
  );
}

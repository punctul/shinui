import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { ElementType } from "react";
import type { TextProps } from "./types";

/**
 * ShinUI Text (Pure Server Component - 0 KB JS client).
 * Polymorphic body text supporting variants, line-clamp, truncation, and pretty wrap.
 */
export function Text({
  as = "p",
  variant = "body",
  size,
  tone,
  weight,
  truncate = false,
  clamp,
  pretty = false,
  color,
  className,
  children,
  style,
  ...props
}: TextProps) {
  const Component = as as ElementType;
  const colorProps = getColorProps(color, style);

  return (
    <Component
      className={cn("shin-text", className)}
      data-variant={variant}
      data-size={size}
      data-tone={tone}
      data-weight={weight}
      data-clamp={clamp}
      data-truncate={truncate ? "true" : undefined}
      data-pretty={pretty ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      {children}
    </Component>
  );
}

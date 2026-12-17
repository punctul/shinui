import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { Ref } from "react";
import type { IconTileProps } from "./types";

/**
 * ShinUI IconTile (Pure Server Component - 0 KB JS client).
 * Token-driven square surface for a single icon or short glyph.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function IconTile({
  color = "primary",
  size = "md",
  variant = "neutral",
  className,
  style,
  children,
  ref,
  ...props
}: IconTileProps & { ref?: Ref<HTMLSpanElement> }) {
  const colorProps = getColorProps(color, style);

  return (
    <span
      ref={ref}
      className={cn("shin-icon-tile", className)}
      data-size={size}
      data-variant={variant}
      {...colorProps}
      {...props}
    >
      <span className="shin-slot shin-icon-tile-glyph">{children}</span>
    </span>
  );
}

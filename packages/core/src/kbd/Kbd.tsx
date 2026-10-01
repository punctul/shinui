import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { KbdProps } from "./types";

/**
 * ShinUI Kbd (Pure Server Component - 0 KB JS client).
 * Typographic keyboard shortcut keycap with subtle 3D border depth.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Kbd({
  className,
  density = "default",
  color,
  style,
  children,
  ...props
}: KbdProps) {
  const colorProps = getColorProps(color, style);

  return (
    <kbd className={cn("shin-kbd", className)} data-density={density} {...colorProps} {...props}>
      {children}
    </kbd>
  );
}

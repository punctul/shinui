import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { BadgeProps } from "./types";

/**
 * ShinUI Badge (Pure Server Component - 0 KB JS client).
 * Status tag, indicator, and counter pill powered by OKLCH color tokens.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Badge({
  className,
  variant = "solid",
  density,
  color = "primary",
  dot = false,
  count,
  overflowCount = 99,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  style,
  children,
  ...props
}: BadgeProps) {
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;
  const isCountMode = count !== undefined;
  const safeCount =
    typeof count === "number" && Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  const displayCount = isCountMode && safeCount > overflowCount ? `${overflowCount}+` : safeCount;
  const colorProps = getColorProps(color, style);

  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: count mode assigns role="img" below
    <span
      className={cn("shin-badge", className)}
      data-variant={variant}
      data-density={density}
      data-counter={isCountMode && !children ? "true" : undefined}
      role={isCountMode && !children ? "img" : undefined}
      aria-label={
        isCountMode && !children
          ? safeCount > overflowCount
            ? `${overflowCount} or more`
            : String(safeCount)
          : undefined
      }
      {...colorProps}
      {...props}
    >
      {leadingSlot && (
        <span className="shin-slot shin-badge-slot shin-badge-slot-left">{leadingSlot}</span>
      )}
      {dot && <span className="shin-badge-dot" aria-hidden="true" />}
      {isCountMode && !children ? (
        <span key={String(displayCount)} className="shin-badge-count">
          {displayCount}
        </span>
      ) : (
        children
      )}
      {isCountMode && children && (
        <span className="shin-badge-count-addon">
          (
          <span key={String(displayCount)} className="shin-badge-count">
            {displayCount}
          </span>
          )
        </span>
      )}
      {trailingSlot && (
        <span className="shin-slot shin-badge-slot shin-badge-slot-right">{trailingSlot}</span>
      )}
    </span>
  );
}

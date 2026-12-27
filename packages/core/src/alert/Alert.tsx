import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { AlertDescriptionProps, AlertProps, AlertTitleProps } from "./types";

/**
 * ShinUI Alert (Pure Server Component - 0 KB JS client).
 * Accessible callout banner with intent variants and icon alignment.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Alert({
  className,
  variant = "soft",
  density,
  color = "info",
  live = false,
  animate = false,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  style,
  children,
  ...props
}: AlertProps) {
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;
  const isUrgent = color === "danger" || color === "warning";
  const role = live ? (isUrgent ? "alert" : "status") : undefined;

  const colorProps = getColorProps(color, style);

  return (
    <div
      role={role}
      className={cn("shin-alert", className)}
      data-variant={variant}
      data-density={density}
      data-animate={animate ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      {leadingSlot && (
        <span className="shin-slot shin-alert-slot shin-alert-slot-left">{leadingSlot}</span>
      )}
      <div className="shin-alert-content">{children}</div>
      {trailingSlot && (
        <span className="shin-slot shin-alert-slot shin-alert-slot-right">{trailingSlot}</span>
      )}
    </div>
  );
}

export function AlertTitle({ as: Tag = "div", className, children, ...props }: AlertTitleProps) {
  return (
    <Tag className={cn("shin-alert-title", className)} {...props}>
      {children}
    </Tag>
  );
}

export function AlertDescription({ className, children, ...props }: AlertDescriptionProps) {
  return (
    <div className={cn("shin-alert-description", className)} {...props}>
      {children}
    </div>
  );
}

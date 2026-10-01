import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { Ref } from "react";
import type { StatusIndicatorProps } from "./types";

/**
 * ShinUI StatusIndicator (Server Component - 0 KB JS client).
 * Live system radar pulse and connection indicator.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function StatusIndicator({
  status = "online",
  size = "md",
  ping = false,
  live = false,
  label,
  color,
  className,
  children,
  style,
  ref,
  ...props
}: StatusIndicatorProps & { ref?: Ref<HTMLSpanElement> }) {
  const displayLabel = label ?? (typeof children === "string" ? children : undefined);
  const hasCustomChildren = children !== undefined;
  const colorProps = getColorProps(color, style);

  const dotContent = (
    <>
      {ping && <span className="shin-status-ping-halo" />}
      <span className="shin-status-dot" />
    </>
  );

  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: dynamic role="status"/"img" supports the label
    <span
      ref={ref}
      role={live ? "status" : hasCustomChildren ? undefined : "img"}
      aria-label={live || !hasCustomChildren ? (displayLabel ?? status) : undefined}
      className={cn("shin-status-indicator", className)}
      data-status={status}
      data-size={size}
      {...colorProps}
      {...props}
    >
      {!live && hasCustomChildren ? (
        <span className="shin-status-dot-wrapper" role="img" aria-label={displayLabel ?? status}>
          {dotContent}
        </span>
      ) : (
        <span className="shin-status-dot-wrapper" aria-hidden="true">
          {dotContent}
        </span>
      )}

      {(displayLabel || children) && (
        <span className="shin-status-label">{children ?? displayLabel}</span>
      )}
    </span>
  );
}

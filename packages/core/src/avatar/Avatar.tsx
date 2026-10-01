// Self-package specifier keeps this server bundle free of the client island.
import { AvatarMedia } from "@punctul/core/avatar/media";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { Children, isValidElement } from "react";
import type { AvatarGroupProps, AvatarProps } from "./types";

/**
 * ShinUI Avatar (Pure Server Component - 0 KB JS client).
 * Profile picture with lazy image loading, fallback initials, and status indicators.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Avatar({
  className,
  src,
  alt = "",
  fallback,
  size,
  status,
  color,
  style,
  ...props
}: AvatarProps) {
  const colorProps = getColorProps(color, style);

  return (
    <div
      className={cn("shin-avatar", className)}
      data-size={size ?? "md"}
      data-size-explicit={size ? "true" : undefined}
      {...colorProps}
      {...props}
    >
      <AvatarMedia src={src} alt={alt} fallback={fallback} className="shin-avatar-image" />

      {status && <span className="shin-avatar-status" data-status={status} aria-hidden="true" />}

      {status && <span className="shin-sr-text">{`Status: ${status}`}</span>}
    </div>
  );
}

/**
 * ShinUI AvatarGroup.
 * Stacks avatars with negative margins and displays an overflow counter (+N).
 */
export function AvatarGroup({
  className,
  max,
  spacing = "normal",
  size,
  children,
  ...props
}: AvatarGroupProps) {
  const childrenArray = Children.toArray(children).filter(isValidElement);
  const totalCount = childrenArray.length;
  const isCapped = max !== undefined && totalCount > max;
  const visibleChildren = isCapped ? childrenArray.slice(0, max) : childrenArray;
  const overflowCount = totalCount - (max ?? totalCount);

  return (
    <div
      className={cn("shin-avatar-group", className)}
      data-spacing={spacing}
      data-size={size}
      {...props}
    >
      {visibleChildren}
      {isCapped && overflowCount > 0 && (
        <span className="shin-avatar shin-avatar-overflow" data-size={size ?? "md"}>
          <span aria-hidden="true">+{overflowCount}</span>
          <span className="shin-sr-text">{`${overflowCount} more`}</span>
        </span>
      )}
    </div>
  );
}

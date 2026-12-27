import { cn } from "@punctul/shared/style";
import type { Ref } from "react";
import type {
  EmptyStateActionsProps,
  EmptyStateDescriptionProps,
  EmptyStateIconProps,
  EmptyStateProps,
  EmptyStateTitleProps,
} from "./types";

/**
 * ShinUI EmptyState Root (Server Component - 0 KB JS client).
 * Placeholder container when datasets or search queries return empty.
 * Modern Data-Attribute Hybrid architecture.
 */
export function EmptyStateRoot({
  variant = "default",
  className,
  children,
  ref,
  ...props
}: EmptyStateProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cn("shin-empty-state", className)} data-variant={variant} {...props}>
      {children}
    </div>
  );
}

export function EmptyStateIcon({
  className,
  children,
  ref,
  ...props
}: EmptyStateIconProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden="true" className={cn("shin-empty-state-icon", className)} {...props}>
      {children}
    </div>
  );
}

export function EmptyStateTitle({
  as: Tag = "h3",
  className,
  children,
  ref,
  ...props
}: EmptyStateTitleProps & { ref?: Ref<HTMLHeadingElement> }) {
  return (
    <Tag ref={ref} className={cn("shin-empty-state-title", className)} {...props}>
      {children}
    </Tag>
  );
}

export function EmptyStateDescription({
  className,
  children,
  ref,
  ...props
}: EmptyStateDescriptionProps & { ref?: Ref<HTMLParagraphElement> }) {
  return (
    <p ref={ref} className={cn("shin-empty-state-description", className)} {...props}>
      {children}
    </p>
  );
}

export function EmptyStateActions({
  className,
  children,
  ref,
  ...props
}: EmptyStateActionsProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cn("shin-empty-state-actions", className)} {...props}>
      {children}
    </div>
  );
}

export const EmptyState = Object.assign(EmptyStateRoot, {
  Root: EmptyStateRoot,
  Icon: EmptyStateIcon,
  Title: EmptyStateTitle,
  Description: EmptyStateDescription,
  Actions: EmptyStateActions,
});

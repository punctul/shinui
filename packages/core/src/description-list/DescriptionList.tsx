import { cn } from "@punctul/shared/style";
import type {
  DescriptionListDescriptionProps,
  DescriptionListItemProps,
  DescriptionListProps,
  DescriptionListTermProps,
} from "./types";

/**
 * ShinUI DescriptionList (Pure Server Component - 0 KB JS client).
 * Semantic `<dl>` for key/value metadata panels, detail drawers, and settings
 * summaries. Horizontal layout collapses to stacked rows on narrow containers.
 */
export function DescriptionListRoot({
  orientation = "vertical",
  density = "default",
  divided = false,
  className,
  children,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      data-orientation={orientation}
      data-density={density}
      data-divided={divided ? "true" : undefined}
      className={cn("shin-description-list", className)}
      {...props}
    >
      {children}
    </dl>
  );
}

/** One term/description pair. Renders a `<div>` so `<dl>` grouping stays valid. */
export function DescriptionListItem({ className, children, ...props }: DescriptionListItemProps) {
  return (
    <div className={cn("shin-description-list-item", className)} {...props}>
      {children}
    </div>
  );
}

export function DescriptionListTerm({ className, children, ...props }: DescriptionListTermProps) {
  return (
    <dt className={cn("shin-description-list-term", className)} {...props}>
      {children}
    </dt>
  );
}

export function DescriptionListDescription({
  className,
  children,
  ...props
}: DescriptionListDescriptionProps) {
  return (
    <dd className={cn("shin-description-list-description", className)} {...props}>
      {children}
    </dd>
  );
}

export const DescriptionList = Object.assign(DescriptionListRoot, {
  Item: DescriptionListItem,
  Term: DescriptionListTerm,
  Description: DescriptionListDescription,
});

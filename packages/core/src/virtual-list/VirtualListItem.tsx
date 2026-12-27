import { cn } from "@punctul/shared/style";
import type { ComponentProps, ReactNode } from "react";

export interface VirtualListItemProps extends ComponentProps<"div"> {
  /** Draw a separator below the row (default: true). */
  separator?: boolean | undefined;
  /** Enable hover and focus affordances for clickable rows (default: false). */
  interactive?: boolean | undefined;
  /** Visual selected state. Selection semantics stay with the consumer (default: false). */
  selected?: boolean | undefined;
  /** Dim the row and mark it aria-disabled (default: false). */
  disabled?: boolean | undefined;
  /** Logical inline-start content rendered before the main text; preferred over `leftSlot`. */
  startSlot?: ReactNode;
  /** Logical inline-end content rendered after the main text; preferred over `rightSlot`. */
  endSlot?: ReactNode;
  /** @deprecated Use `startSlot` instead. */
  leftSlot?: ReactNode;
  /** @deprecated Use `endSlot` instead. */
  rightSlot?: ReactNode;
}

/**
 * ShinUI VirtualListItem (stateless presentational component).
 * Token-driven row chrome for `VirtualList` and `InfiniteList`: padding,
 * separator, density inheritance, state attributes, and left/right slots.
 * The virtualizer owns positioning and measurement; this component owns the
 * visual row only, so custom cards and log layouts can still render raw
 * children through the list render prop.
 */
export function VirtualListItem({
  separator = true,
  interactive = false,
  selected = false,
  disabled = false,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  className,
  children,
  ...props
}: VirtualListItemProps) {
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;

  return (
    <div
      data-separator={separator ? "true" : undefined}
      data-interactive={interactive ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("shin-virtual-list-item", className)}
      {...props}
    >
      {leadingSlot ? (
        <span className="shin-slot shin-virtual-list-item-slot shin-virtual-list-item-slot-left">
          {leadingSlot}
        </span>
      ) : null}

      <div className="shin-virtual-list-item-text">{children}</div>

      {trailingSlot ? (
        <span className="shin-slot shin-virtual-list-item-slot shin-virtual-list-item-slot-right">
          {trailingSlot}
        </span>
      ) : null}
    </div>
  );
}

import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button";
import type {
  PaginationContentProps,
  PaginationEllipsisProps,
  PaginationItemProps,
  PaginationNextProps,
  PaginationPrevProps,
  PaginationProps,
} from "./types";

/**
 * ShinUI Pagination Root (Server Component - 0 KB JS client).
 * Accessible pagination navigation for tables and datasets.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function PaginationRoot({
  density,
  color,
  className,
  style,
  children,
  ...props
}: PaginationProps) {
  const colorProps = getColorProps(color, style);

  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className={cn("shin-pagination", className)}
      data-density={density}
      {...colorProps}
      {...props}
    >
      {children}
    </nav>
  );
}

export function PaginationContent({ className, children, ...props }: PaginationContentProps) {
  return (
    <ul className={cn("shin-pagination-content", className)} {...props}>
      {children}
    </ul>
  );
}

export function PaginationItem({
  isActive = false,
  href,
  color,
  style,
  className,
  children,
  ...rest
}: PaginationItemProps) {
  const variant = isActive ? "solid" : "ghost";

  return (
    <li>
      <Button
        variant={variant}
        color={color}
        style={style}
        className={cn("shin-pagination-item", className)}
        aria-current={isActive ? "page" : undefined}
        {...(rest as ButtonProps)}
        {...(href !== undefined ? ({ href } as Partial<ButtonProps>) : undefined)}
      >
        {children}
      </Button>
    </li>
  );
}

function renderPaginationDirectionItem(
  props: PaginationPrevProps | PaginationNextProps,
  defaultLabel: string,
  defaultAriaLabel: string,
  renderIcon: () => ReactNode,
  iconPosition: "before" | "after",
) {
  const { label = defaultLabel, ariaLabel, className, href, children, ...rest } = props;

  // Avoid overriding custom visible `label` or `children` text with a generic
  // default aria-label (WCAG 2.5.3 Label in Name).
  const resolvedAriaLabel =
    ariaLabel !== undefined
      ? ariaLabel
      : children === undefined && label === defaultLabel
        ? defaultAriaLabel
        : undefined;

  const content =
    children ??
    (iconPosition === "before" ? (
      <>
        {renderIcon()}
        <span>{label}</span>
      </>
    ) : (
      <>
        <span>{label}</span>
        {renderIcon()}
      </>
    ));

  return (
    <PaginationItem
      {...({
        "aria-label": resolvedAriaLabel,
        className,
        ...rest,
        ...(href !== undefined ? { href } : undefined),
      } as unknown as PaginationItemProps)}
    >
      {content}
    </PaginationItem>
  );
}

export function PaginationPrev(props: PaginationPrevProps) {
  return renderPaginationDirectionItem(
    props,
    "Previous",
    "Previous page",
    () => (
      <svg
        className="shin-pagination-arrow-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
    ),
    "before",
  );
}

export function PaginationNext(props: PaginationNextProps) {
  return renderPaginationDirectionItem(
    props,
    "Next",
    "Next page",
    () => (
      <svg
        className="shin-pagination-arrow-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    ),
    "after",
  );
}

export function PaginationEllipsis({
  className,
  label = "More pages",
  children,
  ...props
}: PaginationEllipsisProps) {
  return (
    <li>
      <span className={cn("shin-pagination-ellipsis", className)} {...props}>
        <span aria-hidden="true">{children ?? "…"}</span>
        <span className="shin-sr-text">{label}</span>
      </span>
    </li>
  );
}

export const Pagination = Object.assign(PaginationRoot, {
  Content: PaginationContent,
  Item: PaginationItem,
  Prev: PaginationPrev,
  Next: PaginationNext,
  Ellipsis: PaginationEllipsis,
});

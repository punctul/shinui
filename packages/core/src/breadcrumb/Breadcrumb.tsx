import { cn } from "@punctul/shared/style";
import type {
  BreadcrumbEllipsisProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
} from "./types";

/**
 * ShinUI Breadcrumb (Pure Server Component - 0 KB JS client).
 * Accessible, semantic navigation breadcrumb trail with SEO hierarchy.
 */
export function Breadcrumb({ className, children, ...props }: BreadcrumbProps) {
  return (
    <nav aria-label="breadcrumb" className={cn("shin-breadcrumb", className)} {...props}>
      {children}
    </nav>
  );
}

export function BreadcrumbList({ className, children, ...props }: BreadcrumbListProps) {
  return (
    <ol className={cn("shin-breadcrumb-list", className)} {...props}>
      {children}
    </ol>
  );
}

export function BreadcrumbItem({ className, children, ...props }: BreadcrumbItemProps) {
  return (
    <li className={cn("shin-breadcrumb-item", className)} {...props}>
      {children}
    </li>
  );
}

export function BreadcrumbLink({
  as: Component = "a",
  className,
  children,
  ...props
}: BreadcrumbLinkProps) {
  return (
    <Component className={cn("shin-breadcrumb-link", className)} {...props}>
      {children}
    </Component>
  );
}

export function BreadcrumbPage({ className, children, ...props }: BreadcrumbPageProps) {
  return (
    <span aria-current="page" className={cn("shin-breadcrumb-page", className)} {...props}>
      {children}
    </span>
  );
}

export function BreadcrumbSeparator({
  className,
  children = "/",
  ...props
}: BreadcrumbSeparatorProps) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn("shin-breadcrumb-separator", className)}
      {...props}
    >
      {children}
    </li>
  );
}

export function BreadcrumbEllipsis({
  className,
  children = "…",
  ...props
}: BreadcrumbEllipsisProps) {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      className={cn("shin-breadcrumb-ellipsis", className)}
      {...props}
    >
      {children}
    </span>
  );
}

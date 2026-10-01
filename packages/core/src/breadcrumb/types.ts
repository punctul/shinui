import type { ComponentProps, ElementType, ReactNode } from "react";

export interface BreadcrumbProps extends ComponentProps<"nav"> {
  children?: ReactNode;
}

export interface BreadcrumbListProps extends ComponentProps<"ol"> {
  children?: ReactNode;
}

export interface BreadcrumbItemProps extends ComponentProps<"li"> {
  children?: ReactNode;
}

export interface BreadcrumbLinkProps extends ComponentProps<"a"> {
  as?: ElementType;
  children?: ReactNode;
}

export interface BreadcrumbPageProps extends ComponentProps<"span"> {
  children?: ReactNode;
}

export interface BreadcrumbSeparatorProps extends ComponentProps<"li"> {
  children?: ReactNode;
}

export interface BreadcrumbEllipsisProps extends ComponentProps<"span"> {
  children?: ReactNode;
}

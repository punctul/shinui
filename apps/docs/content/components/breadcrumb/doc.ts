import type { DocItem } from "../../types";

export const doc = {
  slug: "breadcrumb",
  title: "Breadcrumb",
  description:
    "Accessible, semantic navigation breadcrumb trail supporting ellipsis and current page status.",
  rsc: true,
  npmImport:
    'import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@punctul/core/breadcrumb";',
  props: [
    {
      component: "Breadcrumb",
      name: "children",
      type: "ReactNode",
      description: "Root <nav> container for breadcrumb list",
    },
    {
      component: "BreadcrumbList",
      name: "children",
      type: "ReactNode",
      description: "Ordered list (<ol>) wrapping the breadcrumb items",
    },
    {
      component: "BreadcrumbItem",
      name: "children",
      type: "ReactNode",
      description: "Single trail item wrapper (<li>)",
    },
    {
      component: "BreadcrumbLink",
      name: "as",
      type: "ElementType",
      defaultValue: "'a'",
      description: "Custom link component (e.g. Next.js Link)",
    },
    {
      component: "BreadcrumbLink",
      name: "href",
      type: "string",
      description: "Navigation URL destination",
    },
    {
      component: "BreadcrumbPage",
      name: "children",
      type: "ReactNode",
      description: "Current active page item (aria-current='page')",
    },
    {
      component: "BreadcrumbSeparator",
      name: "children",
      type: "ReactNode",
      description: "Divider between trail links (defaults to slash /)",
    },
    {
      component: "BreadcrumbEllipsis",
      name: "children",
      type: "ReactNode",
      description: "Collapsible indicator (...) for truncated trails",
    },
  ],
} satisfies DocItem;

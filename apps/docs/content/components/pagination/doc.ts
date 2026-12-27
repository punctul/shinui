import type { DocItem } from "../../types";

export const doc = {
  slug: "pagination",
  title: "Pagination",
  description:
    "Accessible pagination controls supporting both Server Action URL links (<a>) and Client State callbacks (<button>).",
  rsc: true,
  npmImport: 'import { Pagination } from "@punctul/core/pagination";',
  props: [
    {
      component: "Pagination",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Button scale and gap density",
    },
    {
      component: "Pagination",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description:
        "Semantic intent token (primary, accent, success, etc.) or a custom CSS color for the active page button.",
    },
    {
      component: "PaginationItem",
      name: "isActive",
      type: "boolean",
      defaultValue: "false",
      description: "Highlights the button as the active current page (aria-current=page)",
    },
    {
      component: "PaginationItem",
      name: "color",
      type: "ShinColorProp",
      description: "Optional custom color override for this specific pagination item",
    },
    {
      component: "PaginationItem",
      name: "href",
      type: "string",
      description:
        "Page URL for server-rendered multi-page routing; omit to render a client-state <button>",
    },
    {
      component: "PaginationPrev",
      name: "isActive",
      type: "boolean",
      defaultValue: "false",
      description: "Highlights the previous control with active state styling",
    },
    {
      component: "PaginationPrev",
      name: "color",
      type: "ShinColorProp",
      description: "Optional custom color override for the previous control",
    },
    {
      component: "PaginationPrev",
      name: "href",
      type: "string",
      description: "Link to the previous page with an arrow icon",
    },
    {
      component: "PaginationPrev",
      name: "label",
      type: "string",
      defaultValue: "'Previous'",
      description: "Text label rendered beside the previous arrow icon",
    },
    {
      component: "PaginationPrev",
      name: "ariaLabel",
      type: "string",
      defaultValue: "'Previous page'",
      description: "Accessible name for the previous-page control",
    },
    {
      component: "PaginationNext",
      name: "isActive",
      type: "boolean",
      defaultValue: "false",
      description: "Highlights the next control with active state styling",
    },
    {
      component: "PaginationNext",
      name: "color",
      type: "ShinColorProp",
      description: "Optional custom color override for the next control",
    },
    {
      component: "PaginationNext",
      name: "href",
      type: "string",
      description: "Link to next page with arrow icon",
    },
    {
      component: "PaginationNext",
      name: "label",
      type: "string",
      defaultValue: "'Next'",
      description: "Text label rendered beside the next arrow icon",
    },
    {
      component: "PaginationNext",
      name: "ariaLabel",
      type: "string",
      defaultValue: "'Next page'",
      description: "Accessible name for the next-page control",
    },
    {
      component: "PaginationEllipsis",
      name: "children",
      type: "ReactNode",
      description: "Visual indicator (...) for omitted page numbers",
    },
    {
      component: "PaginationEllipsis",
      name: "label",
      type: "string",
      defaultValue: "'More pages'",
      description: "Screen-reader text describing the omitted range",
    },
    {
      component: "PaginationContent | PaginationRoot",
      name: "…native props",
      type: "ComponentProps<'ul'> / ComponentProps<'nav'>",
      description:
        "Low-level list (Content, also Pagination.Content) and nav (Root, also Pagination.Root) primitives behind <Pagination>",
    },
  ],
  notes: [
    "Pagination.Prev and Pagination.Next accept children to replace the default arrow icon + label (pass a custom icon or text); label and ariaLabel still supply accessible names and defaults.",
  ],
} satisfies DocItem;

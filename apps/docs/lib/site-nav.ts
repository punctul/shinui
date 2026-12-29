/**
 * Primary navigation and docs route predicate, kept apart from `site.ts` so client components do
 * not bundle the nav catalog or core's package.json.
 */

import { DOCS_PATHS, GUIDE_PATHS } from "@/content/route-paths";

interface SiteNavLink {
  href: string;
  label: string;
  /**
   * Route matcher for the active state. Defaults to `pathname.startsWith(href)`.
   * Section links override it to match their whole section instead of the
   * single landing page.
   */
  match?: (pathname: string) => boolean;
}

/**
 * Primary site navigation — one list consumed by the desktop navbar, the
 * mobile site dialog, and the footer documentation column.
 */
export const SITE_NAV: readonly SiteNavLink[] = [
  {
    href: "/docs",
    label: "Docs",
    match: (pathname) => GUIDE_PATHS.has(pathname) || pathname === "/docs/theme-studio",
  },
  {
    href: "/docs/components",
    label: "Components",
    match: (pathname) => pathname.startsWith("/docs/components"),
  },
  {
    href: "/docs/hooks",
    label: "Hooks",
    match: (pathname) => pathname.startsWith("/docs/hooks"),
  },
  {
    href: "/docs/benchmarks",
    label: "Benchmarks",
    match: (pathname) => pathname === "/docs/benchmarks",
  },
  {
    href: "/docs/motion",
    label: "Motion",
    match: (pathname) => pathname === "/docs/motion",
  },
];

/**
 * True only for routes that actually render inside the docs layout. Unknown
 * `/docs/*` paths fall through to the root 404, so they keep the site drawer
 * instead of pointing the navbar trigger at a missing docs drawer.
 */
export function isDocsRoute(pathname: string): boolean {
  return DOCS_PATHS.has(pathname);
}

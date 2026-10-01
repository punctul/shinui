/**
 * Single source of truth for site metadata and primary navigation, shared by
 * the navbar, the mobile site dialog, the footer, and the docs route
 * predicates — so links never drift between surfaces.
 */

import { GUIDE_PATHS } from "@/content/nav";
import corePkg from "../../../packages/core/package.json";

export const SHINUI_VERSION = `v${corePkg.version}`;

/**
 * Project repository URL. `null` until the public repo URL is confirmed —
 * every GitHub link (navbar icon, footer column) hides itself while null
 * instead of pointing at a placeholder page.
 */
export const GITHUB_URL: string | null = null;

export interface SiteNavLink {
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
    match: (pathname) => GUIDE_PATHS.has(pathname),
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
 * True for every route rendered by the docs layout. All docs routes live below
 * `/docs`; the site-level mobile dialog stays out of their way and lets the
 * docs sidebar/drawer own navigation.
 */
export function isDocsRoute(pathname: string): boolean {
  return pathname === "/docs" || pathname.startsWith("/docs/");
}

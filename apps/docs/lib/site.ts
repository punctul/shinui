/**
 * Single source of truth for site metadata and primary navigation, shared by
 * the navbar, the mobile site dialog, the footer, and the docs route
 * predicates — so links never drift between surfaces.
 */

import { GUIDE_PATHS, HOOK_GROUPS, NAV_GROUPS, OVERVIEW_GROUPS } from "@/content/nav";
import corePkg from "../../../packages/core/package.json";

export const SHINUI_VERSION = `v${corePkg.version}`;

const DEFAULT_SITE_URL = "https://shinui.dev";

/**
 * Public docs origin without a trailing slash; used for canonical URLs, Open Graph, robots, and
 * sitemap. Set `NEXT_PUBLIC_SITE_URL` at build time when deploying to another domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");

/** Project repository URL shared by the navbar, footer, and docs links. */
export const GITHUB_URL: string | null = "https://github.com/punctul/shinui";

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

const DOCS_PATHS: ReadonlySet<string> = new Set([
  ...OVERVIEW_GROUPS.flatMap((group) => group.items.map((item) => item.href)),
  ...NAV_GROUPS.flatMap((group) => group.slugs.map((slug) => `/docs/components/${slug}`)),
  ...HOOK_GROUPS.flatMap((group) => group.slugs.map((slug) => `/docs/hooks/${slug}`)),
]);

/**
 * True only for routes that actually render inside the docs layout. Unknown
 * `/docs/*` paths fall through to the root 404, so they keep the site drawer
 * instead of pointing the navbar trigger at a missing docs drawer.
 */
export function isDocsRoute(pathname: string): boolean {
  return DOCS_PATHS.has(pathname);
}

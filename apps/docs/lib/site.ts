/**
 * Single source of truth for site metadata and primary navigation, shared by
 * the navbar, the mobile site dialog, the footer, and the docs route
 * predicates — so links never drift between surfaces.
 */

import corePkg from "../../../packages/core/package.json";

export { isDocsRoute, SITE_NAV } from "./site-nav";

export const SHINUI_VERSION = `v${corePkg.version}`;

const DEFAULT_SITE_URL = "https://shinui.dev";

/**
 * Public docs origin without a trailing slash; used for canonical URLs, Open Graph, robots, and
 * sitemap. Set `NEXT_PUBLIC_SITE_URL` at build time when deploying to another domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");

/** Project repository URL shared by the navbar, footer, and docs links. */
export const GITHUB_URL: string | null = "https://github.com/punctul/shinui";

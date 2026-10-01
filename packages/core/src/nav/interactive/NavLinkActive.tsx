"use client";

import { createContext, type ReactNode, use } from "react";
import { NavLink } from "../Nav";
import type { NavLinkInteractiveProps } from "../types";

const NavPathContext = createContext<string | null>(null);

/**
 * Provides the router pathname so `NavLinkActive` children can resolve their
 * active state. Framework-neutral by design: the app passes the value from its
 * router hook (e.g. `usePathname()`), keeping `@punctul/core` decoupled from
 * Next.js.
 */
export function NavPathProvider({ pathname, children }: { pathname: string; children: ReactNode }) {
  return <NavPathContext value={pathname}>{children}</NavPathContext>;
}

/**
 * NavLink with router-driven active state. Active when `pathname` starts with
 * `href` (or equals it with `exact`), so the longest-lived shell navs (sidebars,
 * top bars, mobile drawers) share one implementation.
 *
 * Must be rendered inside a `NavPathProvider`.
 */
export function NavLinkActive({
  href,
  exact = false,
  match,
  render,
  ...props
}: NavLinkInteractiveProps) {
  const pathname = use(NavPathContext);
  if (pathname === null) {
    throw new Error("NavLinkActive must be rendered inside <NavPathProvider>.");
  }

  const isActive = (() => {
    if (href === undefined) return false;
    if (match) return match(pathname);
    if (exact) return pathname === href;
    // Boundary-aware prefix match: "/docs" matches "/docs" and
    // "/docs/components", never "/docs-other" or "/".
    const normalized = href.length > 1 && href.endsWith("/") ? href.slice(0, -1) : href;
    return pathname === normalized || pathname.startsWith(`${normalized}/`);
  })();

  return (
    <NavLink
      isActive={isActive}
      {...(render !== undefined ? { render } : {})}
      {...(href !== undefined ? { href } : {})}
      {...props}
    />
  );
}

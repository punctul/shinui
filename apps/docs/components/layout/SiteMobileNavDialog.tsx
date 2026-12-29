"use client";

import { Nav } from "@punctul/core/nav";
import { NavLinkActive } from "@punctul/core/nav/interactive";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isDocsRoute, SITE_NAV } from "@/lib/site-nav";
import { DocsMobileNavDrawer } from "./DocsMobileNavDrawer";

/**
 * Mobile navigation for the marketing/overview routes. Documentation pages
 * keep their full sidebar tree in `Sidebar`; this drawer only mounts outside
 * `/docs` so the navbar trigger always has a matching, uniquely identified
 * target.
 */
export function SiteMobileNavDialog() {
  const pathname = usePathname();

  if (isDocsRoute(pathname)) {
    return null;
  }

  return (
    <DocsMobileNavDrawer id="site-mobile-nav" title="Navigation" ariaLabel="Site navigation">
      <Nav aria-label="Site navigation" variant="pill" size="md">
        {SITE_NAV.map((link) => (
          <NavLinkActive
            key={link.href}
            href={link.href}
            match={link.match}
            render={<Link href={link.href} />}
          >
            {link.label}
          </NavLinkActive>
        ))}
      </Nav>
    </DocsMobileNavDrawer>
  );
}

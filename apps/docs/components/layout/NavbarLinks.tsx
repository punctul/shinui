"use client";

import { Nav } from "@punctul/core/nav";
import { NavLinkActive } from "@punctul/core/nav/interactive";
import Link from "next/link";
import { SITE_NAV } from "@/lib/site-nav";

export function NavbarLinks() {
  return (
    <Nav
      aria-label="Site"
      orientation="horizontal"
      variant="pill"
      size="md"
      className="hidden md:flex"
    >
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
  );
}

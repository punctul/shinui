"use client";

import { Navbar, NavbarInner } from "@punctul/core/navbar";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isDocsRoute } from "@/lib/site";

export interface NavbarShellProps {
  menu: ReactNode;
  brand: ReactNode;
  navigation: ReactNode;
  actions: ReactNode;
}

/**
 * App shell for the site header. The sticky bar, height, container, border and
 * blur all come from the ShinUI `Navbar` primitive; this boundary only composes
 * the server-rendered brand, navigation, and actions into the page frame.
 * Docs routes keep the bar pinned so search and sticky sidebars stay flush.
 */
export function NavbarShell({ menu, brand, navigation, actions }: NavbarShellProps) {
  const pathname = usePathname();

  return (
    <Navbar
      variant="blur"
      hideThreshold={120}
      hideOnScroll={!isDocsRoute(pathname)}
      className="shin-docs-site-navbar"
    >
      <NavbarInner>
        <div className="flex items-center gap-lg">
          {menu}
          {brand}
          {navigation}
        </div>
        <div className="flex items-center gap-sm">{actions}</div>
      </NavbarInner>
    </Navbar>
  );
}

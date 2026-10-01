"use client";

import { NavPathProvider } from "@punctul/core/nav/interactive";
import { useLocalStorage } from "@punctul/primitives/sensors";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import {
  addRecentDoc,
  RECENT_DOCS_STORAGE_KEY,
  RECENT_DOCS_STORAGE_OPTIONS,
} from "@/lib/recent-docs";

/**
 * Feeds the router pathname into the shared `NavPathProvider` so every
 * `NavLinkActive` on the site (navbar, sidebar, mobile drawer) resolves its
 * active state from one subscription.
 */
export function NavPathBridge({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [recent, setRecent] = useLocalStorage<string[]>(
    RECENT_DOCS_STORAGE_KEY,
    [],
    RECENT_DOCS_STORAGE_OPTIONS,
  );

  useEffect(() => {
    if (!pathname.startsWith("/docs") || recent[0] === pathname) return;
    setRecent([...addRecentDoc(recent, pathname)]);
  }, [pathname, recent, setRecent]);

  return <NavPathProvider pathname={pathname}>{children}</NavPathProvider>;
}

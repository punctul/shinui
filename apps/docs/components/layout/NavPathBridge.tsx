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
import { isDocsRoute } from "@/lib/site-nav";

/**
 * Isolated leaf subscriber so `useLocalStorage` updates never re-render the
 * docs layout tree beneath `NavPathBridge`.
 */
function RecentDocsTracker({ pathname }: { pathname: string }) {
  const [, setRecent] = useLocalStorage<string[]>(
    RECENT_DOCS_STORAGE_KEY,
    [],
    RECENT_DOCS_STORAGE_OPTIONS,
  );

  useEffect(() => {
    if (!isDocsRoute(pathname)) return;
    setRecent((prev) => {
      if (prev[0] === pathname) return prev;
      return [...addRecentDoc(prev, pathname)];
    });
  }, [pathname, setRecent]);

  return null;
}

/**
 * Feeds the router pathname into the shared `NavPathProvider` so every
 * `NavLinkActive` on the site (navbar, sidebar, mobile drawer) resolves its
 * active state from one subscription.
 */
export function NavPathBridge({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <NavPathProvider pathname={pathname}>
      <RecentDocsTracker pathname={pathname} />
      {children}
    </NavPathProvider>
  );
}

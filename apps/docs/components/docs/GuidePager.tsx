import { GUIDE_NAV } from "@/content/nav";
import { DocPager } from "./DocPager";

export interface GuidePagerProps {
  currentHref: string;
}

/**
 * Previous/next navigation for the linear learning path. Catalog, benchmark,
 * and motion pages are intentionally excluded from GUIDE_NAV.
 */
export function GuidePager({ currentHref }: GuidePagerProps) {
  return <DocPager items={GUIDE_NAV} currentHref={currentHref} ariaLabel="Guide pagination" />;
}

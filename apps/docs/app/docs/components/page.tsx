import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, Boxes } from "lucide-react";
import type { CatalogItem } from "@/components/docs/CatalogGrid";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { type CatalogGroupData, FilterableCatalog } from "@/components/docs/FilterableCatalog";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { getComponentDoc } from "@/content/docs";
import { NAV_GROUPS } from "@/content/nav";
import { SITE_STATS } from "@/content/site-stats";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Component catalog — ShinUI",
  description:
    "Browse every ShinUI component by domain: performance data UI, charts, forms, layout surfaces, and overlays.",
  path: "/docs/components",
});

const COMPONENTS_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  ...NAV_GROUPS.map((group) => ({ id: group.id, label: group.title })),
];

export default function ComponentsCatalogPage() {
  const groups: CatalogGroupData[] = NAV_GROUPS.map((group) => {
    const items: CatalogItem[] = group.slugs
      .map((slug) => getComponentDoc(slug))
      .filter((doc) => doc !== undefined)
      .map((doc) => ({
        slug: doc.slug,
        title: doc.title,
        description: doc.description,
        href: `/docs/components/${doc.slug}`,
        rsc: doc.rsc,
      }));

    return {
      id: group.id,
      title: group.title,
      description: group.description,
      showCount: group.showCount,
      items,
    };
  });

  return (
    <DocsPageShell toc={COMPONENTS_TOC}>
      <OverviewPage
        eyebrow="Explore"
        title="Component catalog"
        breadcrumb="Components"
        description={
          <>
            {SITE_STATS.componentCount} documented components, grouped by the job they do.{" "}
            {SITE_STATS.rscComponentCount} are RSC-safe by default; the rest are explicit client
            islands. Every page includes a live playground, installation options, and the typed API.
          </>
        }
        actions={
          <>
            <Button href="/docs/hooks" variant="outline" rightSlot={<ArrowRight size={ICONS.md} />}>
              Browse hooks
            </Button>
            <Button href="/docs/benchmarks" variant="ghost">
              Run benchmarks
            </Button>
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact" leftSlot={<Boxes size={ICONS.xs} />}>
              {SITE_STATS.componentCount} components
            </Badge>
            <Badge variant="outline" density="compact">
              {SITE_STATS.rscComponentCount} RSC-safe
            </Badge>
            <Badge variant="outline" density="compact">
              live playgrounds
            </Badge>
          </>
        }
      >
        <FilterableCatalog
          groups={groups}
          searchPlaceholder="Filter components by name or keyword..."
          showBoundaryFilter
        />
      </OverviewPage>
    </DocsPageShell>
  );
}

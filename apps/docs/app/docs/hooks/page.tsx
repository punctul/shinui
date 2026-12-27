import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { CodeBlock } from "@punctul/core/codeblock";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, Code2 } from "lucide-react";
import type { CatalogItem } from "@/components/docs/CatalogGrid";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { type CatalogGroupData, FilterableCatalog } from "@/components/docs/FilterableCatalog";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { getHookDoc } from "@/content/docs";
import { HOOK_GROUPS } from "@/content/nav";
import { SITE_STATS } from "@/content/site-stats";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Hook catalog — ShinUI",
  description:
    "Browse ShinUI's headless hooks by domain: state, accessibility, performance, sensors, overlays, forms, and motion.",
  path: "/docs/hooks",
});

const HOOKS_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "usage", label: "Import pattern" },
  ...HOOK_GROUPS.map((group) => ({ id: group.id, label: group.title })),
];

const IMPORT_CODE = `import { useControllableState } from "@punctul/primitives/state";
import { useDismiss, useRovingFocus } from "@punctul/primitives/a11y";
import { useVirtualList } from "@punctul/primitives/performance";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { useForm } from "@punctul/primitives/form";
import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { usePresence } from "@punctul/primitives/motion";`;

export default function HooksCatalogPage() {
  const groups: CatalogGroupData[] = HOOK_GROUPS.map((group) => {
    const items: CatalogItem[] = group.slugs
      .map((slug) => getHookDoc(slug))
      .filter((doc) => doc !== undefined)
      .map((doc) => ({
        slug: doc.slug,
        title: doc.title,
        description: doc.description,
        href: `/docs/hooks/${doc.slug}`,
      }));

    return {
      id: group.id,
      title: group.title,
      description: group.description,
      showCount: true,
      items,
    };
  });

  return (
    <DocsPageShell toc={HOOKS_TOC}>
      <OverviewPage
        eyebrow="Explore"
        title="Hook catalog"
        breadcrumb="Hooks"
        description={
          <>
            {SITE_STATS.hookCount} headless hooks grouped by the problem they solve. They carry no
            styles, no markup, and no component runtime — use them with ShinUI or with your own
            components.
          </>
        }
        actions={
          <>
            <Button
              href="/docs/components"
              variant="outline"
              rightSlot={<ArrowRight size={ICONS.md} />}
            >
              Browse components
            </Button>
            <Button href="/docs/architecture" variant="ghost">
              Architecture
            </Button>
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact" leftSlot={<Code2 size={ICONS.xs} />}>
              {SITE_STATS.hookCount} hooks
            </Badge>
            <Badge variant="outline" density="compact">
              7 domains
            </Badge>
            <Badge variant="outline" density="compact">
              zero styling runtime
            </Badge>
          </>
        }
      >
        <DocSection
          id="usage"
          title="Import pattern"
          description="Use the domain subpath, not the root barrel, so the import graph stays explicit."
          className="mb-2xl"
        >
          <CodeBlock code={IMPORT_CODE} language="tsx" filename="hooks.ts" />
          <Text variant="muted" className="mt-sm">
            The root <InlineCode>@punctul/primitives</InlineCode> barrel intentionally excludes the
            overlay and motion domains, which keep their own subpaths.
          </Text>
        </DocSection>

        <FilterableCatalog groups={groups} searchPlaceholder="Filter hooks by name or keyword..." />
      </OverviewPage>
    </DocsPageShell>
  );
}

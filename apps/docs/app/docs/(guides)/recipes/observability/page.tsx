import { Badge } from "@punctul/core/badge";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode } from "@punctul/core/typography";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuideCard } from "@/components/docs/GuideCard";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { LogConsoleRecipe } from "./log-console-recipe";

export const metadata = buildPageMetadata({
  title: "Observability console — ShinUI",
  description:
    "Recipe: a virtualized log console over 5,000 deterministic events with level filters, text search, live counts, and an empty state.",
  path: "/docs/recipes/observability",
});

const OBSERVABILITY_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "preview", label: "Live preview" },
  { id: "composition", label: "Composition" },
  { id: "adapt", label: "Adapt it" },
];

const COMPOSITION = [
  {
    slug: "virtual-list",
    title: "VirtualList",
    description:
      "Fixed-height virtualization that mounts only the visible rows plus overscan over 5,000 events.",
  },
  {
    slug: "input",
    title: "Input",
    description: "Case-insensitive text search over messages and service names.",
  },
  {
    slug: "toggle-group",
    title: "ToggleGroup",
    description: "Single-select level filter (All, Debug, Info, Warn, Error) with roving focus.",
  },
  {
    slug: "badge",
    title: "Badge",
    description: "Per-level severity pills in rows and live totals beside the filter.",
  },
  {
    slug: "stat",
    title: "Stat",
    description: "Compact KPI row for ingested events, error rate, and warnings.",
  },
  {
    slug: "sparkline",
    title: "Sparkline",
    description: "Per-bucket trend lines derived from the same deterministic event set.",
  },
  {
    slug: "empty-state",
    title: "EmptyState",
    description: "Fallback shown inside the list when no events match the filters.",
  },
] as const;

export default function ObservabilityRecipePage() {
  return (
    <DocsPageShell toc={OBSERVABILITY_TOC}>
      <OverviewPage
        eyebrow="Recipe"
        title="Observability console"
        breadcrumb="Observability console"
        breadcrumbHref="/docs/recipes"
        breadcrumbSection="Recipes"
        description={
          <>
            A log console over 5,000 deterministic events. <InlineCode>VirtualList</InlineCode>{" "}
            keeps the DOM small while a level <InlineCode>ToggleGroup</InlineCode> and a search{" "}
            <InlineCode>Input</InlineCode> filter the stream live, with an announced result count
            and per-level totals.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              Client island
            </Badge>
            <Badge variant="outline" density="compact">
              5,000 events
            </Badge>
            <Badge variant="outline" density="compact">
              Virtualized
            </Badge>
          </>
        }
      >
        <DocSection
          id="preview"
          title="Live preview"
          description="Filter by level, search for a service or message, and scroll the list. Only the viewport rows are mounted; counts update as filters change."
        >
          <LogConsoleRecipe />
        </DocSection>

        <DocSection
          id="composition"
          title="Composition"
          description="Every piece is a documented component; follow a link for props, defaults, and its live playground."
        >
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {COMPOSITION.map((item) => (
              <GuideCard
                key={item.slug}
                href={`/docs/components/${item.slug}`}
                title={item.title}
                description={item.description}
                eyebrow="Component"
              />
            ))}
          </div>
        </DocSection>

        <DocSection
          id="adapt"
          title="Adapt it"
          description="Stream real events into the same list shape without changing the row renderer."
        >
          <List marker="none" tone="muted">
            <ListItem>
              Keep a stable <InlineCode>id</InlineCode> on every event and pass a fixed{" "}
              <InlineCode>itemHeight</InlineCode>; switch to a height function only if rows wrap to
              multiple lines.
            </ListItem>
            <ListItem>
              Apply level and text filters before the list and wrap the query in{" "}
              <InlineCode>useDeferredValue</InlineCode> so typing stays responsive on large buffers.
            </ListItem>
            <ListItem>
              Put the <InlineCode>ToggleGroup</InlineCode> value and search text in local state, and
              reset the scroll container when filters change (here via a keyed remount) so the
              viewport never sits past the filtered result length.
            </ListItem>
            <ListItem>
              Announce the result count through a single{" "}
              <InlineCode>role=&quot;status&quot;</InlineCode> line and render an{" "}
              <InlineCode>EmptyState</InlineCode> for zero matches instead of an empty scroll
              region.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/recipes/observability" />
      </OverviewPage>
    </DocsPageShell>
  );
}

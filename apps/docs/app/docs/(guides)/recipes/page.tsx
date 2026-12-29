import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuideCard } from "@/components/docs/GuideCard";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Recipes — ShinUI",
  description:
    "Complete compositions that combine ShinUI components into real data-dense screens: a data dashboard, a validated settings form, an observability log console, and a file upload queue.",
  path: "/docs/recipes",
});

const RECIPES_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "how-to-read", label: "How to read a recipe" },
];

const RECIPES = [
  {
    slug: "server-grid",
    href: "/docs/recipes/server-grid",
    title: "Server grid",
    description:
      "A Server Component grid over 1,000 orders where the URL holds sorting, search, and pagination.",
    components: ["DataTable"],
  },
  {
    slug: "deployments",
    href: "/docs/recipes/deployments",
    title: "Deployments console",
    description: "A server-paginated table where each row opens its log and configuration diff.",
    components: ["DataTable", "LogViewer", "DiffViewer"],
  },
  {
    slug: "dashboard",
    href: "/docs/recipes/dashboard",
    title: "Data dashboard",
    description:
      "An operations overview pairing KPI stats and sparklines with a selectable, filterable service DataTable and a live selection summary.",
    components: ["Stat", "Sparkline", "DataTable", "Badge", "Button"],
  },
  {
    slug: "settings-form",
    href: "/docs/recipes/settings-form",
    title: "Settings form",
    description:
      "A validated project settings form with inline errors, an error summary, a loading submit state, and an announced success alert.",
    components: ["Form", "Input", "NativeSelect", "Switch", "Textarea", "Alert", "Button"],
  },
  {
    slug: "observability",
    href: "/docs/recipes/observability",
    title: "Observability console",
    description:
      "A virtualized log console over 5,000 deterministic events with level filters, text search, live counts, and an empty state.",
    components: ["VirtualList", "Input", "ToggleGroup", "Badge", "Stat", "Sparkline"],
  },
  {
    slug: "upload",
    href: "/docs/recipes/upload",
    title: "File upload",
    description:
      "A dropzone upload queue with per-file progress, retries, rejection feedback, and live status announcements.",
    components: ["Dropzone", "Progress", "List", "Button", "Alert", "Badge"],
  },
] as const;

export default function RecipesPage() {
  return (
    <DocsPageShell toc={RECIPES_TOC}>
      <OverviewPage
        eyebrow="Recipes"
        title="Recipes"
        breadcrumb="Recipes"
        breadcrumbHref="/docs"
        description={
          <>
            Complete compositions that combine ShinUI components into real data-dense screens. Each
            recipe pairs a server-rendered guide with one co-located client island and deterministic
            in-memory data, so you can copy the composition without a backend.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              6 recipes
            </Badge>
            <Badge variant="outline" density="compact">
              Server page + client island
            </Badge>
            <Badge variant="outline" density="compact">
              Deterministic data
            </Badge>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 xl:grid-cols-3">
          {RECIPES.map((recipe) => (
            <GuideCard
              key={recipe.slug}
              href={recipe.href}
              title={recipe.title}
              description={recipe.description}
              eyebrow="Recipe"
              meta={recipe.components.map((component) => (
                <Badge key={component} variant="outline" density="compact">
                  {component}
                </Badge>
              ))}
            />
          ))}
        </div>

        <DocSection
          id="how-to-read"
          title="How to read a recipe"
          description="Every recipe follows the same page shape, so you can lift a screen piece by piece."
        >
          <div className="space-y-md">
            <List marker="none" tone="muted">
              <ListItem>
                The page around each preview is a Server Component; only the interactive preview is
                a <InlineCode>&quot;use client&quot;</InlineCode> island.
              </ListItem>
              <ListItem>
                Data is generated with a seeded PRNG or fixed values, so server and client render
                the same markup and hydration stays clean.
              </ListItem>
              <ListItem>
                The composition list on each page links to every component&apos;s docs page, props,
                and playground for the pieces the island uses.
              </ListItem>
              <ListItem>
                Copy the composition, swap the data source, and keep the component props rather than
                overriding typography or surfaces with classes.
              </ListItem>
            </List>
            <div className="flex flex-wrap items-center gap-sm">
              <Button href="/docs/composition" variant="outline" density="compact">
                Composition &amp; slots
              </Button>
              <Button href="/docs/getting-started" variant="ghost" density="compact">
                Getting started
              </Button>
            </div>
            <Text variant="muted">
              Interactive previews run entirely in the browser with local state. Nothing is fetched
              or persisted.
            </Text>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/recipes" />
      </OverviewPage>
    </DocsPageShell>
  );
}

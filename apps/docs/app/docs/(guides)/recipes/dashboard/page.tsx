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
import { DashboardRecipe } from "./dashboard-recipe";

export const metadata = buildPageMetadata({
  title: "Data dashboard — ShinUI",
  description:
    "Recipe: an operations dashboard with KPI stats and sparklines over a selectable, filterable, virtualized service DataTable.",
  path: "/docs/recipes/dashboard",
});

const DASHBOARD_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "preview", label: "Live preview" },
  { id: "composition", label: "Composition" },
  { id: "adapt", label: "Adapt it" },
];

const COMPOSITION = [
  {
    slug: "stat",
    title: "Stat",
    description: "KPI labels, values, trends, and the sparkline chart slot.",
  },
  {
    slug: "sparkline",
    title: "Sparkline",
    description: "Inline SVG trend lines inside each stat card.",
  },
  {
    slug: "data-table",
    title: "DataTable",
    description:
      "Sorting, built-in toolbar filtering, column resizing and visibility, virtualization, and multi-row selection.",
  },
  {
    slug: "badge",
    title: "Badge",
    description: "Status pills rendered in a custom cell for healthy, degraded, and down services.",
  },
  {
    slug: "button",
    title: "Button",
    description: "The Clear selection action wired to the controlled selection set.",
  },
] as const;

export default function DashboardRecipePage() {
  return (
    <DocsPageShell toc={DASHBOARD_TOC}>
      <OverviewPage
        eyebrow="Recipe"
        title="Data dashboard"
        breadcrumb="Data dashboard"
        breadcrumbHref="/docs/recipes"
        breadcrumbSection="Recipes"
        description={
          <>
            An operations overview that puts four KPI stats above a dense service table. The table
            is built entirely on <InlineCode>DataTable</InlineCode> features — sorting, search,
            column controls, virtualization, and selection — with the page owning only the selected
            key set.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              Client island
            </Badge>
            <Badge variant="outline" density="compact">
              120 services
            </Badge>
            <Badge variant="outline" density="compact">
              Controlled selection
            </Badge>
          </>
        }
      >
        <DocSection
          id="preview"
          title="Live preview"
          description="Sort by clicking a header, search from the toolbar, resize or hide columns, and select rows to update the status line."
        >
          <DashboardRecipe />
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
          description="Swap the deterministic generator for your API and keep the composition."
        >
          <List marker="none" tone="muted">
            <ListItem>
              Generate rows once with a seeded function (or fetch them on the server) and pass a
              stable <InlineCode>id</InlineCode> per row; keep selection controlled with a{" "}
              <InlineCode>Set</InlineCode> of ids.
            </ListItem>
            <ListItem>
              Use <InlineCode>cell</InlineCode> renderers for formatted numbers and status badges,
              but leave the raw <InlineCode>accessorKey</InlineCode> values intact so toolbar
              filtering and sorting keep working.
            </ListItem>
            <ListItem>
              Turn on <InlineCode>virtualized</InlineCode> and{" "}
              <InlineCode>virtualHeight</InlineCode> when rows can grow past a few dozen; enable{" "}
              <InlineCode>enableColumnResizing</InlineCode> and{" "}
              <InlineCode>enableColumnVisibility</InlineCode> for wide datasets.
            </ListItem>
            <ListItem>
              Keep bulk actions (here, Clear selection) outside the table and drive them from the
              same controlled key set so the status line and table never disagree.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/recipes/dashboard" />
      </OverviewPage>
    </DocsPageShell>
  );
}

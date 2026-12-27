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
import { UploadRecipe } from "./upload-recipe";

export const metadata = buildPageMetadata({
  title: "File upload recipe — ShinUI",
  description:
    "Recipe: a Dropzone feeding an upload queue with per-file progress, retries, rejection feedback, and announced status changes.",
  path: "/docs/recipes/upload",
});

const UPLOAD_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "preview", label: "Live preview" },
  { id: "composition", label: "Composition" },
  { id: "accessibility", label: "Accessibility & UX notes" },
  { id: "adapt", label: "Adapt it" },
];

const COMPOSITION = [
  {
    slug: "dropzone",
    title: "Dropzone",
    description:
      "Drag-and-drop or click-to-browse file picker with accept, maxSize, and maxFiles validation plus built-in rejection feedback.",
  },
  {
    slug: "progress",
    title: "Progress",
    description:
      "Determinate overall queue and per-file bars, each labelled with the file name and formatted percentage.",
  },
  {
    slug: "list",
    title: "List",
    description: "Semantic queue rows with no marker and token-driven spacing.",
  },
  {
    slug: "button",
    title: "Button",
    description: "Retry, Remove, and Clear all actions wired to the local queue state.",
  },
  {
    slug: "alert",
    title: "Alert",
    description: "Live rejection summary announced when files fail type, size, or count checks.",
  },
  {
    slug: "badge",
    title: "Badge",
    description: "Status pills for queued, uploading, done, and failed queue entries.",
  },
  {
    slug: "empty-state",
    title: "EmptyState",
    description: "Dashed placeholder shown while the queue has no files.",
  },
] as const;

export default function UploadRecipePage() {
  return (
    <DocsPageShell toc={UPLOAD_TOC}>
      <OverviewPage
        eyebrow="Recipe"
        title="File upload recipe"
        breadcrumb="File upload recipe"
        breadcrumbHref="/docs/recipes"
        breadcrumbSection="Recipes"
        description={
          <>
            A <InlineCode>Dropzone</InlineCode> feeding a local upload queue. Accepted files enter a{" "}
            <InlineCode>List</InlineCode> of rows with a status <InlineCode>Badge</InlineCode>, a
            per-file <InlineCode>Progress</InlineCode> bar, and Retry or Remove actions; rejected
            files surface in a live <InlineCode>Alert</InlineCode>. Uploads are simulated in-browser
            with no network calls.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              Client island
            </Badge>
            <Badge variant="outline" density="compact">
              Dropzone + Progress
            </Badge>
            <Badge variant="outline" density="compact">
              Simulated uploads
            </Badge>
          </>
        }
      >
        <DocSection
          id="preview"
          title="Live preview"
          description="Drop or browse images, PDFs, and CSVs up to 10 MB (4 files per drop). Uploads run two at a time; a file whose name starts with fail (for example fail-report.png) fails on its first attempt so you can try Retry. Rejected files show inline and in the alert below the zone."
        >
          <UploadRecipe />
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
          id="accessibility"
          title="Accessibility & UX notes"
          description="Keyboard paths, live announcements, and timer cleanup are built into the island."
        >
          <List marker="none" tone="muted">
            <ListItem>
              The <InlineCode>Dropzone</InlineCode> exposes button semantics: Tab reaches it and
              Enter or Space opens the file dialog. Rejections are rendered by the zone in a{" "}
              <InlineCode>role=&quot;alert&quot;</InlineCode> message and again in the live{" "}
              <InlineCode>Alert</InlineCode> with the rejected file names.
            </ListItem>
            <ListItem>
              Each <InlineCode>Progress</InlineCode> exposes{" "}
              <InlineCode>role=&quot;progressbar&quot;</InlineCode> with an accessible name that
              includes the file name, plus <InlineCode>aria-valuenow</InlineCode> and formatted
              value text.
            </ListItem>
            <ListItem>
              Queue transitions are announced through a polite{" "}
              <InlineCode>role=&quot;status&quot;</InlineCode> live region. Retry and Remove buttons
              include the file name in their <InlineCode>aria-label</InlineCode> so the actions stay
              distinguishable.
            </ListItem>
            <ListItem>
              One interval inside <InlineCode>useEffect</InlineCode> drives every active upload and
              is cleared on unmount, when the queue empties, and when all work finishes. Removing a
              row or retrying drops or resets its entry before the next tick, so stale progress
              never writes back.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="adapt"
          title="Adapt it"
          description="Swap the simulated tick for real upload progress while keeping the queue shape."
        >
          <List marker="none" tone="muted">
            <ListItem>
              Keep the entry shape (<InlineCode>id</InlineCode>, <InlineCode>name</InlineCode>,{" "}
              <InlineCode>size</InlineCode>, <InlineCode>status</InlineCode>,{" "}
              <InlineCode>progress</InlineCode>, <InlineCode>error</InlineCode>) and map real
              progress events into the same <InlineCode>setEntries</InlineCode> updates.
            </ListItem>
            <ListItem>
              Replace the interval with your upload client and cancel in-flight requests in the
              effect cleanup or when a row is removed. Keep server-side type and size validation
              authoritative; Dropzone limits are a client convenience.
            </ListItem>
            <ListItem>
              Keep the live region for completion and failure counts, and leave the retry path
              idempotent so repeated clicks cannot start duplicate uploads for the same entry.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/recipes/upload" />
      </OverviewPage>
    </DocsPageShell>
  );
}

import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent } from "@punctul/core/card";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { CHANGELOG_RELEASES } from "@/content/changelog";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { GITHUB_URL, SHINUI_VERSION } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Changelog — ShinUI",
  description:
    "Release history and highlights for ShinUI packages: variant harmonization, nested themes, data UI expansion, tokens, charts, and the CLI.",
  path: "/docs/changelog",
});

const CHANGELOG_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  ...CHANGELOG_RELEASES.map((release) => ({ id: release.id, label: release.version })),
];

const PACKAGE_CHANGELOGS = [
  { label: "@punctul/core", path: "core" },
  { label: "@punctul/primitives", path: "primitives" },
  { label: "@punctul/tokens", path: "tokens" },
  { label: "@punctul/shared", path: "shared" },
  { label: "shinui CLI", path: "cli" },
] as const;

export default function ChangelogPage() {
  return (
    <DocsPageShell toc={CHANGELOG_TOC}>
      <OverviewPage
        eyebrow="Project"
        title="Changelog"
        breadcrumb="Changelog"
        breadcrumbHref="/docs"
        description={
          <>
            Release history and highlights across the <InlineCode>@punctul/*</InlineCode> packages
            and the <InlineCode>shinui</InlineCode> CLI. Each package keeps the authoritative notes
            in its own CHANGELOG file.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              {SHINUI_VERSION}
            </Badge>
            <Badge variant="outline" density="compact">
              @punctul/* packages
            </Badge>
          </>
        }
      >
        <Alert color="info" className="mb-xl">
          <AlertTitle>Authoritative source</AlertTitle>
          <AlertDescription>
            <Text variant="muted">
              This page is a concise summary of shipped releases. Package changelogs are
              authoritative, and changesets may be pending for unreleased work.
            </Text>
          </AlertDescription>
        </Alert>

        {CHANGELOG_RELEASES.map((release) => (
          <DocSection
            key={release.id}
            id={release.id}
            title={`${release.version} — ${release.title}`}
            description={release.summary}
          >
            <Card density="compact">
              <CardContent>
                <div className="space-y-md">
                  <List marker="disc" tone="muted">
                    {release.highlights.map((highlight) => (
                      <ListItem key={highlight}>{highlight}</ListItem>
                    ))}
                  </List>
                  <div className="flex flex-wrap items-center gap-xs">
                    {release.packages.map((pkg) => (
                      <Badge key={pkg} variant="outline" density="compact">
                        {pkg}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </DocSection>
        ))}

        {GITHUB_URL && (
          <Card density="compact" className="mt-xl">
            <CardContent>
              <div className="space-y-sm">
                <Text as="p" variant="semibold">
                  Full package changelogs
                </Text>
                <Text variant="muted">
                  Each package keeps the complete release notes in its own CHANGELOG file on GitHub.
                </Text>
                <div className="flex flex-wrap gap-sm">
                  {PACKAGE_CHANGELOGS.map((pkg) => (
                    <Button
                      key={pkg.path}
                      href={`${GITHUB_URL}/blob/main/packages/${pkg.path}/CHANGELOG.md`}
                      target="_blank"
                      rel="noreferrer"
                      variant="outline"
                      density="compact"
                    >
                      {pkg.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <GuidePager currentHref="/docs/changelog" />
      </OverviewPage>
    </DocsPageShell>
  );
}

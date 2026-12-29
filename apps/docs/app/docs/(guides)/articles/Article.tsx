import type { ReactNode } from "react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";

export interface ArticleSection {
  id: string;
  title: string;
  body: ReactNode;
}

export function Article({
  href,
  title,
  description,
  sections,
}: {
  href: string;
  title: string;
  description: string;
  sections: readonly ArticleSection[];
}) {
  return (
    <DocsPageShell
      toc={[
        { id: "overview", label: "Overview" },
        ...sections.map((section) => ({ id: section.id, label: section.title })),
      ]}
    >
      <OverviewPage
        eyebrow="Engineering note"
        title={title}
        breadcrumb={title}
        breadcrumbHref="/docs"
        description={description}
      >
        {sections.map((section) => (
          <DocSection key={section.id} id={section.id} title={section.title}>
            <div className="space-y-md">{section.body}</div>
          </DocSection>
        ))}
        <GuidePager currentHref={href} />
      </OverviewPage>
    </DocsPageShell>
  );
}

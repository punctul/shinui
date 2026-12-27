import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, MessageCircleQuestion } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { FaqAccordion } from "@/components/docs/FaqAccordion";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { FAQ_GROUPS } from "@/content/faq";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Frequently asked questions — ShinUI",
  description:
    "ShinUI frequently asked questions: React and Next.js compatibility, RSC boundaries, styling, data UI, distribution, and maintenance.",
  path: "/docs/faq",
});

const FAQ_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  ...FAQ_GROUPS.map((group) => ({ id: group.id, label: group.title })),
  { id: "more", label: "Still need an answer?" },
];

export default function FaqPage() {
  return (
    <DocsPageShell toc={FAQ_TOC}>
      <OverviewPage
        eyebrow="Project"
        title="Frequently asked questions"
        breadcrumb="FAQ"
        breadcrumbHref="/docs"
        description={
          <>
            Short, direct answers to the questions that come up before adopting a UI system. If a
            question is missing, the component and guide pages go deeper.
          </>
        }
        badges={
          <>
            <Badge
              variant="soft"
              density="compact"
              leftSlot={<MessageCircleQuestion size={ICONS.xs} />}
            >
              {FAQ_GROUPS.reduce((total, group) => total + group.items.length, 0)} answers
            </Badge>
            <Badge variant="outline" density="compact">
              React 19+
            </Badge>
          </>
        }
      >
        {FAQ_GROUPS.map((group) => (
          <DocSection
            key={group.id}
            id={group.id}
            title={group.title}
            description={`${group.items.length} questions`}
          >
            <FaqAccordion items={group.items} idPrefix={group.id} />
          </DocSection>
        ))}

        <DocSection id="more" title="Still need an answer?">
          <Text variant="muted">
            Start with the component page for its exact API, or read the architecture guide for the
            reasoning behind the server/client split.
          </Text>
          <div className="mt-md flex flex-wrap gap-sm">
            <Button
              href="/docs/components"
              variant="solid"
              rightSlot={<ArrowRight size={ICONS.sm} />}
            >
              Component catalog
            </Button>
            <Button href="/docs/architecture" variant="outline">
              Architecture
            </Button>
            <Button href="/docs/comparison" variant="ghost">
              Comparison &amp; fit
            </Button>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/faq" />
      </OverviewPage>
    </DocsPageShell>
  );
}

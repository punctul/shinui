import { Badge } from "@punctul/core/badge";
import { InlineCode, Text } from "@punctul/core/typography";
import { type ReactNode, ViewTransition } from "react";
import { COMPONENT_PAGER_ITEMS, HOOK_PAGER_ITEMS } from "@/content/nav-index";
import type { DocItemView } from "@/content/types";
import { loadPlayground } from "../playground/generated-playgrounds";
import { DocPageActions } from "./DocPageActions";
import { DocPager } from "./DocPager";
import { DocSection } from "./DocSection";
import { DocsPageShell } from "./DocsPageShell";
import { InstallTabs } from "./InstallTabs";
import { OverviewPage } from "./OverviewPage";
import { PropsTable } from "./PropsTable";
import type { TocItem } from "./toc-types";

export interface DocArticleProps {
  doc: DocItemView;
  kind: "component" | "hook";
  /** TOC entries for content-rendered extra sections, inserted after the playground. */
  extraToc?: readonly TocItem[] | undefined;
  children?: ReactNode;
}

function buildToc(
  doc: DocItemView,
  kind: "component" | "hook",
  extraToc: readonly TocItem[] | undefined,
): TocItem[] {
  const isHook = kind === "hook";
  const hasReturns = isHook || (doc.returns?.length ?? 0) > 0;

  return [
    { id: "overview", label: "Overview" },
    {
      id: "playground",
      label: isHook ? "Interactive Live Playground" : "Interactive Playground",
    },
    ...(extraToc ?? []),
    { id: "installation", label: "Installation" },
    { id: "props", label: isHook ? "Parameters & Options" : "Props API" },
    ...(hasReturns ? [{ id: "returns", label: "Return Value" }] : []),
  ];
}

/**
 * Shared documentation article renderer for component and hook pages.
 * Rendered on the server; only the interactive playground is a client island.
 */
export async function DocArticle({ doc, kind, extraToc, children }: DocArticleProps) {
  const isHook = kind === "hook";
  const toc = buildToc(doc, kind, extraToc);
  const currentHref = isHook ? `/docs/hooks/${doc.slug}` : `/docs/components/${doc.slug}`;
  const Playground = await loadPlayground(isHook ? "hook" : "component", doc.slug);
  const markdownPath = isHook ? `/md/hooks/${doc.slug}` : `/md/components/${doc.slug}`;

  return (
    <DocsPageShell toc={toc}>
      <ViewTransition
        key={`${kind}-${doc.slug}`}
        name="shin-doc-article"
        share={{
          "nav-forward": "shin-vt-forward",
          "nav-back": "shin-vt-back",
          default: "shin-vt-crossfade",
        }}
        default="none"
      >
        <OverviewPage
          title={isHook ? <InlineCode>{doc.title}</InlineCode> : doc.title}
          description={doc.description}
          breadcrumb={doc.title}
          breadcrumbSection={isHook ? "Hooks" : "Components"}
          breadcrumbHref={isHook ? "/docs/hooks" : "/docs/components"}
          badges={
            isHook ? (
              <Badge variant="ghost">Headless Utility Hook</Badge>
            ) : doc.rsc ? (
              <Badge variant="ghost">React Server Component (RSC)</Badge>
            ) : (
              <Badge variant="outline">Client Component</Badge>
            )
          }
          actions={<DocPageActions markdownPath={markdownPath} />}
        >
          <DocSection
            id="playground"
            title={isHook ? "Interactive Live Playground" : "Interactive Playground"}
          >
            {Playground ? <Playground /> : null}
          </DocSection>

          {children}

          <DocSection id="installation" title="Installation">
            <Text variant="muted">
              {isHook ? (
                <>
                  ShinUI supports both distribution models: ejecting hook source code directly into
                  your project or importing from <InlineCode>@punctul/primitives</InlineCode>:
                </>
              ) : (
                <>
                  ShinUI supports both distribution models: ejecting component code directly into
                  your project (shadcn-style) or importing from package subpaths:
                </>
              )}
            </Text>
            <InstallTabs cliEject={doc.cliEject} npmImport={doc.npmImport} />
          </DocSection>

          <DocSection id="props" title={isHook ? "Parameters & Options" : "Props API"}>
            <PropsTable
              props={doc.props}
              emptyMessage={
                isHook ? "This hook does not accept any arguments or options." : undefined
              }
            />
          </DocSection>

          {(isHook || (doc.returns?.length ?? 0) > 0) && (
            <DocSection id="returns" title="Return Value">
              {doc.returnType && (
                <div className="mb-lg flex items-center gap-sm">
                  <Text as="span" variant="muted">
                    Signature:
                  </Text>
                  <InlineCode>{doc.returnType}</InlineCode>
                </div>
              )}
              <PropsTable
                props={doc.returns ?? []}
                kind="returns"
                emptyMessage={isHook ? "This hook returns void (no return value)." : undefined}
              />
            </DocSection>
          )}

          <DocPager
            items={isHook ? HOOK_PAGER_ITEMS : COMPONENT_PAGER_ITEMS}
            currentHref={currentHref}
            ariaLabel={isHook ? "Hook pagination" : "Component pagination"}
          />
        </OverviewPage>
      </ViewTransition>
    </DocsPageShell>
  );
}

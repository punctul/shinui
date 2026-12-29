import { Badge } from "@punctul/core/badge";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { type ReactNode, ViewTransition } from "react";
import { COMPONENT_PAGER_ITEMS, HOOK_PAGER_ITEMS } from "@/content/nav-index";
import type { DocItemView } from "@/content/types";
import { loadPlayground } from "../playground/generated-playgrounds";
import { PlaygroundCliProvider } from "../playground/playground-cli-context";
import { DocPageActions } from "./DocPageActions";
import { DocPager } from "./DocPager";
import { DocSection } from "./DocSection";
import { DocsPageShell } from "./DocsPageShell";
import { InstallTabs } from "./InstallTabs";
import { OverviewPage } from "./OverviewPage";
import { PropsTable } from "./PropsTable";
import type { TocItem } from "./toc-types";

interface DocArticleProps {
  doc: DocItemView;
  kind: "component" | "hook";
  /** TOC entries for content-rendered extra sections, inserted after the installation section. */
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
    { id: "playground", label: "Playground" },
    { id: "installation", label: "Installation" },
    ...(extraToc ?? []),
    ...(doc.notes && doc.notes.length > 0 ? [{ id: "notes", label: "Usage notes" }] : []),
    { id: "props", label: isHook ? "Parameters" : "Props" },
    ...(hasReturns ? [{ id: "returns", label: "Returns" }] : []),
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
              <Badge variant="ghost">Headless utility hook</Badge>
            ) : doc.rsc ? (
              <Badge variant="ghost">RSC-safe component</Badge>
            ) : (
              <Badge variant="outline">Client component</Badge>
            )
          }
          actions={<DocPageActions markdownPath={markdownPath} />}
        >
          <DocSection id="playground" title="Playground">
            <PlaygroundCliProvider cliEject={doc.cliEject}>
              {Playground ? <Playground /> : null}
            </PlaygroundCliProvider>
          </DocSection>

          <DocSection id="installation" title="Installation">
            <Text variant="muted">
              {isHook ? (
                <>
                  Import from <InlineCode>@punctul/primitives</InlineCode>, or eject the hook source
                  with the CLI.
                </>
              ) : (
                <>Import from the package subpath, or eject the source with the CLI.</>
              )}
            </Text>
            <InstallTabs cliEject={doc.cliEject} npmImport={doc.npmImport} />
          </DocSection>

          {children}

          {doc.notes && doc.notes.length > 0 && (
            <DocSection id="notes" title="Usage notes">
              <List>
                {doc.notes.map((note) => (
                  <ListItem key={note}>{note}</ListItem>
                ))}
              </List>
            </DocSection>
          )}

          <DocSection id="props" title={isHook ? "Parameters" : "Props"}>
            <PropsTable
              props={doc.props}
              emptyMessage={
                isHook ? "This hook does not accept any arguments or options." : undefined
              }
            />
          </DocSection>

          {(isHook || (doc.returns?.length ?? 0) > 0) && (
            <DocSection id="returns" title="Returns">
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

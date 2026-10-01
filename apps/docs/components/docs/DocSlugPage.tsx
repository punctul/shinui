import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import type { DocItemView } from "@/content/types";
import { DocArticle } from "./DocArticle";
import type { TocItem } from "./toc-types";

interface DocSlugPageProps {
  doc: DocItemView | undefined;
  kind: "component" | "hook";
  extra?: ComponentType | undefined;
  extraToc?: readonly TocItem[] | undefined;
}

/**
 * Shared renderer for the component and hook `[slug]` pages. Keeps `notFound`
 * and the `DocArticle` shell in one place so the two routes cannot drift.
 */
export function DocSlugPage({ doc, kind, extra: Extra, extraToc }: DocSlugPageProps) {
  if (!doc) notFound();

  return (
    <DocArticle doc={doc} kind={kind} extraToc={extraToc}>
      {Extra ? <Extra /> : null}
    </DocArticle>
  );
}

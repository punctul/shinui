import type { Metadata } from "next";
import { DocSlugPage } from "@/components/docs/DocSlugPage";
import { getAllComponents, getComponentDoc } from "@/content/docs";
import { COMPONENT_EXTRA_TOC, COMPONENT_EXTRAS } from "@/content/extras";
import { buildDocMetadata } from "@/lib/doc-metadata";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllComponents().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildDocMetadata(getComponentDoc(slug));
}

export default async function ComponentDocPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <DocSlugPage
      doc={getComponentDoc(slug)}
      kind="component"
      extra={Object.hasOwn(COMPONENT_EXTRAS, slug) ? COMPONENT_EXTRAS[slug] : undefined}
      extraToc={Object.hasOwn(COMPONENT_EXTRA_TOC, slug) ? COMPONENT_EXTRA_TOC[slug] : undefined}
    />
  );
}

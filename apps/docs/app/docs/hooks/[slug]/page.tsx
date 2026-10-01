import type { Metadata } from "next";
import { DocSlugPage } from "@/components/docs/DocSlugPage";
import { getAllHooks, getHookDoc } from "@/content/docs";
import { buildDocMetadata } from "@/lib/doc-metadata";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllHooks().map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildDocMetadata(getHookDoc(slug));
}

export default async function HookDocPage({ params }: PageProps) {
  const { slug } = await params;
  return <DocSlugPage doc={getHookDoc(slug)} kind="hook" />;
}

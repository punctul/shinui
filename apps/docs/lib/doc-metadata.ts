import type { Metadata } from "next";
import { HOOK_REGISTRY } from "@/content/registry";
import type { DocItemView } from "@/content/types";

const HOOK_SLUGS: ReadonlySet<string> = new Set(HOOK_REGISTRY.map((entry) => entry.slug));
const OG_IMAGE = { url: "/icons/icon-512x512.png", width: 512, height: 512, alt: "ShinUI" };

/** Shared `<title>`/description/canonical/social shape for every doc route. */
export function buildPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "ShinUI",
      title,
      description,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** Shared `<title>`/description/canonical/social shape for every doc slug route. */
export function buildDocMetadata(doc: DocItemView | undefined): Metadata {
  if (!doc) return {};
  const path = `/docs/${HOOK_SLUGS.has(doc.slug) ? "hooks" : "components"}/${doc.slug}`;
  return buildPageMetadata({
    title: `${doc.title} — ShinUI`,
    description: doc.description,
    path,
  });
}

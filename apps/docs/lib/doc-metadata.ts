import type { Metadata } from "next";
import type { DocItemView } from "@/content/types";

/** Shared `<title>`/description shape for every doc slug route. */
export function buildDocMetadata(doc: DocItemView | undefined): Metadata {
  return doc ? { title: `${doc.title} — ShinUI`, description: doc.description } : {};
}

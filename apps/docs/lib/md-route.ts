import type { DocItemView } from "../content/types";
import { docToMarkdown } from "./doc-markdown";

export const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
};

export const NOT_FOUND_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "no-store",
};

export function markdownResponse(
  kind: "component" | "hook",
  doc: DocItemView | undefined,
): Response {
  if (!doc) {
    return new Response("Not found\n", { status: 404, headers: NOT_FOUND_HEADERS });
  }

  return new Response(docToMarkdown(doc, kind), { headers: MARKDOWN_HEADERS });
}

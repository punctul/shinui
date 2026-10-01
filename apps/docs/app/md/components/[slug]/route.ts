import { getComponentDoc } from "@/content/docs";
import { docToMarkdown } from "@/lib/doc-markdown";

export const dynamic = "force-dynamic";

const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
};

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getComponentDoc(slug);

  if (!doc) {
    return new Response("Not found\n", { status: 404, headers: MARKDOWN_HEADERS });
  }

  return new Response(docToMarkdown(doc, "component"), {
    headers: MARKDOWN_HEADERS,
  });
}

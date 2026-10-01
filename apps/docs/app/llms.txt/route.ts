import { getAllComponents, getAllHooks } from "@/content/docs";
import { OVERVIEW_GROUPS } from "@/content/nav";

export const dynamic = "force-dynamic";

const PLAIN_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600",
};

/**
 * LLM-friendly documentation index. The spec expects an H1, a short summary,
 * and markdown link lists; component/hook links point at the per-page
 * `text/markdown` routes so assistants get the API tables, not HTML.
 */
export async function GET() {
  const components = getAllComponents();
  const hooks = getAllHooks();

  const lines: string[] = [
    "# ShinUI",
    "",
    "> Server-first React 19 UI for data-dense applications: RSC-safe components, virtualized data UI, zero-dependency charts, and headless hooks.",
    "",
    "## Documentation",
    "",
    ...OVERVIEW_GROUPS.flatMap((group) =>
      group.items.map((item) => {
        const description = item.description ? `: ${item.description}` : "";
        return `- [${item.label}](${item.href})${description}`;
      }),
    ),
    "",
    "## Components",
    "",
    ...components.map((doc) => `- [${doc.title}](/md/components/${doc.slug}): ${doc.description}`),
    "",
    "## Hooks",
    "",
    ...hooks.map((doc) => `- [${doc.title}](/md/hooks/${doc.slug}): ${doc.description}`),
    "",
  ];

  return new Response(`${lines.join("\n")}\n`, { headers: PLAIN_HEADERS });
}

import { getAllComponents, getComponentDoc } from "@/content/docs";
import { markdownResponse } from "@/lib/md-route";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllComponents().map((doc) => ({ slug: doc.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return markdownResponse("component", getComponentDoc(slug));
}

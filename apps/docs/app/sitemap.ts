import type { MetadataRoute } from "next";
import { OVERVIEW_GROUPS } from "@/content/nav";
import { COMPONENT_REGISTRY, HOOK_REGISTRY } from "@/content/registry";
import { SITE_URL } from "@/lib/site";

const SITEMAP_PATHS: readonly string[] = [
  "/",
  ...OVERVIEW_GROUPS.flatMap((group) => group.items.map((item) => item.href)),
  ...COMPONENT_REGISTRY.map((entry) => `/docs/components/${entry.slug}`),
  ...HOOK_REGISTRY.map((entry) => `/docs/hooks/${entry.slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}

import { HOOK_GROUPS, NAV_GROUPS } from "./nav";
import { COMPONENT_REGISTRY, HOOK_REGISTRY } from "./registry";

const CHART_GROUP = NAV_GROUPS.find((group) => group.id === "charts");

/**
 * Derived, single-source site statistics. Marketing copy and catalog headers
 * read from here instead of hardcoding counts that drift from the generated
 * registry.
 *
 * `chartFamilies` excludes the base chart engine entry (`chart`); the engine is
 * shared infrastructure, not a chart family.
 */
export const SITE_STATS = {
  componentCount: COMPONENT_REGISTRY.length,
  rscComponentCount: COMPONENT_REGISTRY.filter((entry) => entry.rsc).length,
  hookCount: HOOK_REGISTRY.length,
  hookGroupCount: HOOK_GROUPS.length,
  chartFamilyCount: CHART_GROUP?.slugs.filter((slug) => slug !== "chart").length ?? 0,
  chartFamilySlugs: CHART_GROUP?.slugs.filter((slug) => slug !== "chart") ?? [],
} as const;

import { HOOK_GROUPS, type HookGroup, NAV_GROUPS, type NavGroup, OVERVIEW_GROUPS } from "./nav";
import { COMPONENT_REGISTRY, HOOK_REGISTRY, type RegistryEntry } from "./registry";

const COMPONENT_BY_SLUG = new Map(COMPONENT_REGISTRY.map((entry) => [entry.slug, entry]));
const HOOK_BY_SLUG = new Map(HOOK_REGISTRY.map((entry) => [entry.slug, entry]));

export interface GroupedRegistryEntries<TGroup> {
  group: TGroup;
  entries: RegistryEntry[];
}

/**
 * Registry entries grouped by the taxonomy in `content/nav.ts`. Sidebar and
 * the command palette share this derived index instead of rebuilding the same
 * slug maps and group filters independently.
 */
export const COMPONENT_GROUP_ENTRIES: readonly GroupedRegistryEntries<NavGroup>[] = NAV_GROUPS.map(
  (group) => ({
    group,
    entries: group.slugs
      .map((slug) => COMPONENT_BY_SLUG.get(slug))
      .filter((entry): entry is RegistryEntry => entry !== undefined),
  }),
);

export const HOOK_GROUP_ENTRIES: readonly GroupedRegistryEntries<HookGroup>[] = HOOK_GROUPS.map(
  (group) => ({
    group,
    entries: group.slugs
      .map((slug) => HOOK_BY_SLUG.get(slug))
      .filter((entry): entry is RegistryEntry => entry !== undefined),
  }),
);

export interface DocLinkEntry {
  href: string;
  label: string;
  description: string;
  group: string;
}

/**
 * Flat link index for cross-surface features (recent pages today, search
 * suggestions tomorrow). Derived from the same registry and taxonomy that
 * drive the sidebar, so no second slug list can drift.
 */
const DOC_LINKS: readonly DocLinkEntry[] = [
  ...OVERVIEW_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      href: item.href,
      label: item.label,
      description: item.description ?? "",
      group: group.title,
    })),
  ),
  ...COMPONENT_GROUP_ENTRIES.flatMap(({ group, entries }) =>
    entries.map((entry) => ({
      href: `/docs/components/${entry.slug}`,
      label: entry.title,
      description: entry.description,
      group: group.title,
    })),
  ),
  ...HOOK_GROUP_ENTRIES.flatMap(({ group, entries }) =>
    entries.map((entry) => ({
      href: `/docs/hooks/${entry.slug}`,
      label: entry.title,
      description: entry.description,
      group: group.title,
    })),
  ),
];

export const DOC_LINK_BY_HREF: ReadonlyMap<string, DocLinkEntry> = new Map(
  DOC_LINKS.map((entry) => [entry.href, entry]),
);

export interface PagerEntry {
  href: string;
  label: string;
  group?: string | undefined;
}

export const COMPONENT_PAGER_ITEMS: readonly PagerEntry[] = COMPONENT_GROUP_ENTRIES.flatMap(
  ({ group, entries }) =>
    entries.map((entry) => ({
      href: `/docs/components/${entry.slug}`,
      label: entry.title,
      group: group.title,
    })),
);

export const HOOK_PAGER_ITEMS: readonly PagerEntry[] = HOOK_GROUP_ENTRIES.flatMap(
  ({ group, entries }) =>
    entries.map((entry) => ({
      href: `/docs/hooks/${entry.slug}`,
      label: entry.title,
      group: group.title,
    })),
);

export function getPagerNeighbors(
  items: readonly PagerEntry[],
  currentHref: string,
): { previous: PagerEntry | undefined; next: PagerEntry | undefined } {
  const index = items.findIndex((item) => item.href === currentHref);
  if (index === -1) return { previous: undefined, next: undefined };
  return {
    previous: index > 0 ? items[index - 1] : undefined,
    next: index < items.length - 1 ? items[index + 1] : undefined,
  };
}

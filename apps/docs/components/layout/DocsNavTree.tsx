import { Badge } from "@punctul/core/badge";
import { NavLabel, NavSection } from "@punctul/core/nav";
import { NavLinkActive } from "@punctul/core/nav/interactive";
import Link from "next/link";
import { type NavBadgeMode, OVERVIEW_GROUPS } from "@/content/nav";
import { COMPONENT_GROUP_ENTRIES, HOOK_GROUP_ENTRIES } from "@/content/nav-index";
import type { RegistryEntry } from "@/content/registry";

function renderBadge(entry: RegistryEntry, mode: NavBadgeMode) {
  if (mode === "none" || !entry.rsc) return null;
  return (
    <Badge variant="ghost" density="ultra">
      RSC
    </Badge>
  );
}

export function DocsNavTree() {
  return (
    <div className="space-y-xl">
      {OVERVIEW_GROUPS.map((group) => (
        <NavSection key={group.id} label={group.title}>
          <NavLabel>{group.title}</NavLabel>
          {group.items.map((item) => (
            <NavLinkActive
              key={item.href}
              href={item.href}
              exact
              render={<Link href={item.href} />}
            >
              <span>{item.label}</span>
            </NavLinkActive>
          ))}
        </NavSection>
      ))}

      {COMPONENT_GROUP_ENTRIES.map(({ group, entries }) => (
        <NavSection key={group.id} label={group.title}>
          <NavLabel>
            {group.showCount ? `${group.title} (${entries.length})` : group.title}
          </NavLabel>
          {entries.map((entry) => {
            const href = `/docs/components/${entry.slug}`;
            return (
              <NavLinkActive key={entry.slug} href={href} exact render={<Link href={href} />}>
                <span>{entry.title}</span>
                {renderBadge(entry, group.badge)}
              </NavLinkActive>
            );
          })}
        </NavSection>
      ))}

      {HOOK_GROUP_ENTRIES.map(({ group, entries }) => (
        <NavSection key={group.id} label={group.title}>
          <NavLabel>{`${group.title} (${entries.length})`}</NavLabel>
          {entries.map((entry) => {
            const href = `/docs/hooks/${entry.slug}`;
            return (
              <NavLinkActive key={entry.slug} href={href} exact render={<Link href={href} />}>
                {entry.title}
              </NavLinkActive>
            );
          })}
        </NavSection>
      ))}
    </div>
  );
}

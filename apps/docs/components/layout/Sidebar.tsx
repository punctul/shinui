import { Badge } from "@punctul/core/badge";
import { Nav, NavLabel, NavSection } from "@punctul/core/nav";
import { NavLinkActive } from "@punctul/core/nav/interactive";
import { ScrollArea } from "@punctul/core/scroll-area";
import { Separator } from "@punctul/core/separator";
import Link from "next/link";
import { type NavBadgeMode, OVERVIEW_GROUPS } from "@/content/nav";
import { COMPONENT_GROUP_ENTRIES, HOOK_GROUP_ENTRIES } from "@/content/nav-index";
import type { RegistryEntry } from "@/content/registry";
import { DocsMobileNavDrawer } from "./DocsMobileNavDrawer";
import { SidebarActiveScroller } from "./SidebarActiveScroller";

function renderBadge(entry: RegistryEntry, mode: NavBadgeMode) {
  if (mode === "none" || !entry.rsc) return null;
  return (
    <Badge variant="ghost" density="ultra">
      RSC
    </Badge>
  );
}

export function Sidebar() {
  const content = (
    <ScrollArea className="h-full space-y-xl">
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
    </ScrollArea>
  );

  return (
    <>
      <aside
        aria-label="Documentation navigation"
        className="shin-docs-sticky-pane hidden md:flex w-70 shrink-0"
      >
        <SidebarActiveScroller />
        <Nav
          aria-label="Documentation"
          variant="pill"
          size="md"
          className="h-full min-w-0 flex-1 pl-lg py-xl"
        >
          {content}
        </Nav>
        <Separator orientation="vertical" />
      </aside>

      <DocsMobileNavDrawer>
        <Nav aria-label="Documentation navigation" variant="pill" size="md" className="h-full">
          {content}
        </Nav>
      </DocsMobileNavDrawer>
    </>
  );
}

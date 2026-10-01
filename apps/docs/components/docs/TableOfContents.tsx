"use client";

import { Nav, NavLabel, NavLink } from "@punctul/core/nav";
import { ScrollArea } from "@punctul/core/scroll-area";
import { useScrollSpy } from "@punctul/primitives/sensors";
import { usePathname } from "next/navigation";
import type { TocItem } from "./toc-types";

export interface TableOfContentsProps {
  items: readonly TocItem[];
}

/**
 * "On this page" navigation. Section metadata is provided by the server page,
 * so the links are present in the initial HTML. Active highlighting is
 * resolved by the shared `useScrollSpy` sensor; anchors keep their native
 * hash/history behaviour.
 */
export function TableOfContents({ items }: TableOfContentsProps) {
  const pathname = usePathname();
  const itemIds = items.map((item) => item.id);
  // Dynamic component/hook routes reuse the same TOC ids; the pathname key
  // re-binds the observer to the headings that the navigation just replaced.
  const activeId = useScrollSpy(itemIds, { updateKey: pathname }) ?? "";

  return (
    <aside className="shin-docs-sticky-pane hidden xl:block w-60 shrink-0">
      <ScrollArea className="h-full py-2xl">
        <NavLabel className="mb-lg">On this page</NavLabel>
        <Nav aria-label="On this page" size="sm">
          {items.map((item) => (
            <NavLink
              key={item.id}
              href={`#${item.id}`}
              isActive={activeId === item.id}
              currentWhenActive="location"
            >
              {item.label}
            </NavLink>
          ))}
        </Nav>
      </ScrollArea>
    </aside>
  );
}

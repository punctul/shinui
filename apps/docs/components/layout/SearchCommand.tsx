"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@punctul/core/command";
import { Text } from "@punctul/core/typography";
import { useLocalStorage } from "@punctul/primitives/sensors";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { OVERVIEW_GROUPS } from "@/content/nav";
import { COMPONENT_GROUP_ENTRIES, DOC_LINK_BY_HREF, HOOK_GROUP_ENTRIES } from "@/content/nav-index";
import {
  MAX_RECENT_DOCS,
  RECENT_DOCS_STORAGE_KEY,
  RECENT_DOCS_STORAGE_OPTIONS,
} from "@/lib/recent-docs";

export interface SearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenShortcuts?: (() => void) | undefined;
  onExitComplete?: (() => void) | undefined;
}

export function SearchCommand({
  open,
  onOpenChange,
  onOpenShortcuts,
  onExitComplete,
}: SearchCommandProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [recent] = useLocalStorage<string[]>(
    RECENT_DOCS_STORAGE_KEY,
    [],
    RECENT_DOCS_STORAGE_OPTIONS,
  );

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const recentLinks = useMemo(
    () =>
      recent
        .map((href) => DOC_LINK_BY_HREF.get(href))
        .filter((entry): entry is NonNullable<typeof entry> => entry !== undefined)
        .slice(0, MAX_RECENT_DOCS),
    [recent],
  );

  const handleSelect = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const handleShortcuts = () => {
    onOpenChange(false);
    onOpenShortcuts?.();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      onExitComplete={onExitComplete}
      hotkey={false}
    >
      <CommandInput placeholder="Search components, hooks, or guides..." onValueChange={setQuery} />
      <CommandList>
        <CommandEmpty>
          <Text as="p" variant="semibold">
            No matching results
          </Text>
          <Text as="p" variant="muted">
            Try “virtualization”, “validation”, “charts”, or “toast”.
          </Text>
        </CommandEmpty>

        {query.trim().length === 0 && recentLinks.length > 0 && (
          <CommandGroup heading="Recently visited">
            {recentLinks.map((entry) => (
              <CommandItem key={entry.href} onSelect={() => handleSelect(entry.href)}>
                <span>{entry.label}</span>
                <CommandShortcut>{entry.group}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {onOpenShortcuts && (
          <CommandGroup heading="Help">
            <CommandItem keywords={["shortcuts", "hotkeys", "keyboard"]} onSelect={handleShortcuts}>
              <span>Keyboard shortcuts</span>
              <CommandShortcut>?</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        )}

        {OVERVIEW_GROUPS.map((group) => (
          <CommandGroup key={group.id} heading={group.title}>
            {group.items.map((item) => (
              <CommandItem
                key={item.href}
                keywords={[item.description ?? "", group.title]}
                onSelect={() => handleSelect(item.href)}
              >
                <span>{item.label}</span>
                {item.href === "/docs/benchmarks" && <CommandShortcut>100K</CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}

        {COMPONENT_GROUP_ENTRIES.map(({ group, entries }) => (
          <CommandGroup key={group.id} heading={group.title}>
            {entries.map((entry) => (
              <CommandItem
                key={entry.slug}
                keywords={[entry.description, group.title]}
                onSelect={() => handleSelect(`/docs/components/${entry.slug}`)}
              >
                <span>{entry.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}

        {HOOK_GROUP_ENTRIES.map(({ group, entries }) => (
          <CommandGroup key={group.id} heading={group.title}>
            {entries.map((entry) => (
              <CommandItem
                key={entry.slug}
                keywords={[entry.description, group.title]}
                onSelect={() => handleSelect(`/docs/hooks/${entry.slug}`)}
              >
                <span>{entry.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}

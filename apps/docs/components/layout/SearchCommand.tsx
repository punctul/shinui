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

const SEARCH_ALIASES: Readonly<Record<string, readonly string[]>> = {
  accordion: ["collapse", "details", "faq"],
  alert: ["banner", "notice", "callout"],
  "alert-dialog": ["confirm", "confirmation", "warning"],
  "box-plot-chart": ["boxplot", "distribution"],
  breadcrumb: ["crumbs"],
  button: ["btn", "cta", "action"],
  calendar: ["date", "day", "month"],
  "candlestick-chart": ["ohlc", "stock", "finance"],
  codeblock: ["code", "syntax", "snippet"],
  "color-picker": ["swatch", "palette"],
  combobox: ["autocomplete", "typeahead", "search select"],
  command: ["palette", "cmdk", "search"],
  "context-menu": ["right click", "context", "menu"],
  "data-table": ["datatable", "grid", "spreadsheet", "filter", "sort"],
  "date-picker": ["datepicker", "date picker"],
  "date-time-picker": ["datetime", "date time"],
  "donut-chart": ["pie", "doughnut"],
  "dropdown-menu": ["menu", "popup", "select menu"],
  dropzone: ["upload", "file", "drag and drop"],
  "empty-state": ["no data", "zero state", "nothing"],
  "funnel-chart": ["conversion", "funnel"],
  "gauge-chart": ["speedometer", "gauge"],
  "heatmap-chart": ["heat", "matrix", "heatmap"],
  "hover-card": ["preview", "popover hover", "hover preview"],
  kbd: ["shortcut", "key", "keyboard key"],
  menubar: ["menu bar", "app menu"],
  modal: ["dialog", "drawer", "sheet", "popup"],
  "number-field": ["stepper", "spinbutton", "number input"],
  "otp-input": ["otp", "pin", "verification", "2fa"],
  pagination: ["pager", "pages"],
  progress: ["spinner", "loader", "loading", "bar"],
  "radar-chart": ["spider", "radar"],
  resizable: ["split panes", "splitpane", "resize"],
  "sankey-chart": ["flow", "sankey", "diagram"],
  "scatter-chart": ["points", "correlation", "scatter"],
  "scroll-area": ["scrollbar", "overflow", "scroll"],
  select: ["dropdown", "picker", "option list"],
  skeleton: ["shimmer", "placeholder", "loading"],
  sparkline: ["spark", "trend", "mini chart"],
  stat: ["metric", "kpi", "statistic"],
  switch: ["toggle", "on off"],
  tabs: ["tab", "panels", "tabbed"],
  "theme-studio": ["dark mode", "colors", "oklch", "palette"],
  timeline: ["history", "feed", "events"],
  toast: ["snackbar", "notification", "alert", "message"],
  "toggle-group": ["segmented", "segmented control", "button group"],
  transfer: ["transfer list", "shuttle", "move items"],
  "tree-view": ["tree", "hierarchy", "folder"],
  "treemap-chart": ["treemap", "hierarchy", "nested"],
  "use-clipboard": ["copy", "paste", "clipboard"],
  "use-color-mode": ["dark mode", "theme", "color mode"],
  "use-dismiss": ["outside click", "escape", "light dismiss"],
  "use-floating": ["positioning", "tooltip", "popover", "anchor"],
  "use-form": ["validation", "errors", "form state"],
  "use-hotkey": ["shortcut", "keyboard", "hotkeys"],
  "use-local-storage": ["persist", "storage", "localstorage"],
  "use-media-query": ["breakpoint", "responsive", "media"],
  "use-virtual-list": ["virtualization", "virtual", "windowing"],
  "virtual-grid": ["masonry", "grid virtual", "virtualization"],
  "virtual-list": ["infinite", "scroller", "virtualization"],
  "waterfall-chart": ["bridge", "waterfall"],
};

function entryKeywords(
  slug: string,
  description: string,
  groupTitle: string,
  kind: string,
  rsc?: boolean,
): string[] {
  const spaced = slug.replaceAll("-", " ");
  const aliases = SEARCH_ALIASES[slug] ?? [];
  const boundary = rsc === undefined ? [] : [rsc ? "rsc server" : "client"];
  return [slug, spaced, kind, ...boundary, description, groupTitle, ...aliases];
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
            {group.items.map((item) => {
              const slug = item.href.split("/").filter(Boolean).pop() ?? "";
              return (
                <CommandItem
                  key={item.href}
                  keywords={entryKeywords(slug, item.description ?? "", group.title, "guide")}
                  onSelect={() => handleSelect(item.href)}
                >
                  <span className="flex flex-col min-w-0">
                    <span className="truncate">{item.label}</span>
                    {item.description && (
                      <Text as="span" variant="muted" size="sm" className="truncate">
                        {item.description}
                      </Text>
                    )}
                  </span>
                  <CommandShortcut>
                    {item.href === "/docs/benchmarks" ? "100K" : "Guide"}
                  </CommandShortcut>
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}

        {COMPONENT_GROUP_ENTRIES.map(({ group, entries }) => (
          <CommandGroup key={group.id} heading={group.title}>
            {entries.map((entry) => (
              <CommandItem
                key={entry.slug}
                keywords={entryKeywords(
                  entry.slug,
                  entry.description,
                  group.title,
                  "component",
                  entry.rsc,
                )}
                onSelect={() => handleSelect(`/docs/components/${entry.slug}`)}
              >
                <span className="flex flex-col min-w-0">
                  <span className="truncate">{entry.title}</span>
                  {entry.description && (
                    <Text as="span" variant="muted" size="sm" className="truncate">
                      {entry.description}
                    </Text>
                  )}
                </span>
                <CommandShortcut>Component</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}

        {HOOK_GROUP_ENTRIES.map(({ group, entries }) => (
          <CommandGroup key={group.id} heading={group.title}>
            {entries.map((entry) => (
              <CommandItem
                key={entry.slug}
                keywords={entryKeywords(entry.slug, entry.description, group.title, "hook")}
                onSelect={() => handleSelect(`/docs/hooks/${entry.slug}`)}
              >
                <span className="flex flex-col min-w-0">
                  <span className="truncate">{entry.title}</span>
                  {entry.description && (
                    <Text as="span" variant="muted" size="sm" className="truncate">
                      {entry.description}
                    </Text>
                  )}
                </span>
                <CommandShortcut>Hook</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}

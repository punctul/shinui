"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "@punctul/core/empty-state";
import { Input } from "@punctul/core/input";
import { NativeSelect } from "@punctul/core/select/native";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Search, X } from "lucide-react";
import { startTransition, useDeferredValue, useMemo, useState } from "react";
import { CatalogGrid, type CatalogItem } from "./CatalogGrid";
import { DocSection } from "./DocSection";

export interface CatalogGroupData {
  id: string;
  title: string;
  description: string;
  showCount?: boolean | undefined;
  items: readonly CatalogItem[];
}

interface FilterableCatalogProps {
  groups: readonly CatalogGroupData[];
  searchPlaceholder: string;
  showBoundaryFilter?: boolean | undefined;
}

type BoundaryFilter = "all" | "rsc" | "client";

export function FilterableCatalog({
  groups,
  searchPlaceholder,
  showBoundaryFilter = false,
}: FilterableCatalogProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [boundary, setBoundary] = useState<BoundaryFilter>("all");
  const [activeGroup, setActiveGroup] = useState<string>("all");

  const totalCount = useMemo(
    () => groups.reduce((sum, group) => sum + group.items.length, 0),
    [groups],
  );

  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const isFiltered = query.trim().length > 0 || boundary !== "all" || activeGroup !== "all";

  const filteredGroups = useMemo(() => {
    const tokens = normalizedQuery.length > 0 ? normalizedQuery.split(/\s+/) : [];

    return groups.map((group) => {
      if (activeGroup !== "all" && group.id !== activeGroup) {
        return { ...group, items: [] as readonly CatalogItem[] };
      }
      const items = group.items.filter((item) => {
        if (boundary === "rsc" && !item.rsc) return false;
        if (boundary === "client" && item.rsc !== false) return false;
        if (tokens.length === 0) return true;
        const haystack = `${item.title} ${item.slug} ${item.description}`.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      });
      return { ...group, items };
    });
  }, [groups, activeGroup, boundary, normalizedQuery]);

  const matchCount = useMemo(
    () => filteredGroups.reduce((sum, group) => sum + group.items.length, 0),
    [filteredGroups],
  );

  const resetFilters = () => {
    setQuery("");
    startTransition(() => {
      setBoundary("all");
      setActiveGroup("all");
    });
  };

  return (
    <>
      <div className="flex flex-col gap-md lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-sm">
          <div className="min-w-60 flex-1">
            <Input
              type="search"
              density="compact"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              leftSlot={<Search size={ICONS.sm} aria-hidden="true" />}
              rightSlot={
                query.length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    density="ultra"
                    iconOnly
                    aria-label="Clear filter"
                    onClick={() => setQuery("")}
                  >
                    <X size={ICONS.xs} aria-hidden="true" />
                  </Button>
                ) : undefined
              }
              onChange={(event) => {
                setQuery(event.currentTarget.value);
              }}
            />
          </div>

          <div className="w-52 shrink-0">
            <NativeSelect
              density="compact"
              aria-label="Filter by category"
              value={activeGroup}
              onChange={(event) => {
                const next = event.currentTarget.value;
                startTransition(() => {
                  setActiveGroup(next);
                });
              }}
            >
              <option value="all">All categories ({totalCount})</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.title} ({group.items.length})
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-sm">
          {showBoundaryFilter && (
            <ToggleGroup
              type="single"
              density="compact"
              aria-label="Filter by rendering boundary"
              value={boundary}
              onValueChange={(next) => {
                startTransition(() => {
                  setBoundary((typeof next === "string" && next ? next : "all") as BoundaryFilter);
                });
              }}
            >
              <ToggleGroupItem value="all">All</ToggleGroupItem>
              <ToggleGroupItem value="rsc">RSC-safe</ToggleGroupItem>
              <ToggleGroupItem value="client">Client</ToggleGroupItem>
            </ToggleGroup>
          )}

          <Badge variant="outline" density="compact">
            {isFiltered ? `${matchCount} of ${totalCount}` : `${totalCount} total`}
          </Badge>

          <span className="sr-only" role="status" aria-live="polite">
            {isFiltered
              ? `Showing ${matchCount} of ${totalCount} items`
              : `Showing all ${totalCount} items`}
          </span>

          {isFiltered && (
            <Button type="button" variant="ghost" density="compact" onClick={resetFilters}>
              Reset
            </Button>
          )}
        </div>
      </div>

      {matchCount === 0 && (
        <EmptyState className="mt-2xl">
          <EmptyStateIcon>
            <Search size={ICONS.xl} aria-hidden="true" />
          </EmptyStateIcon>
          <EmptyStateTitle>No matching items</EmptyStateTitle>
          <EmptyStateDescription>
            Nothing matched your current filter. Clear the search query or reset category filters.
          </EmptyStateDescription>
          <EmptyStateActions>
            <Button type="button" variant="outline" density="compact" onClick={resetFilters}>
              Reset filters
            </Button>
          </EmptyStateActions>
        </EmptyState>
      )}

      {filteredGroups.map((group) => (
        <DocSection
          key={group.id}
          id={group.id}
          hidden={group.items.length === 0}
          title={group.showCount ? `${group.title} (${group.items.length})` : group.title}
          description={group.description}
        >
          <CatalogGrid items={group.items} animateTransitions />
        </DocSection>
      ))}
    </>
  );
}

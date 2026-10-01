import { cn } from "@punctul/shared/style";
import { ViewTransition } from "react";
import { GuideCard } from "./GuideCard";

export interface CatalogItem {
  slug: string;
  title: string;
  description: string;
  href: string;
  rsc?: boolean | undefined;
}

export interface CatalogGridProps {
  items: readonly CatalogItem[];
  animateTransitions?: boolean | undefined;
  className?: string | undefined;
}

/**
 * Grouped catalog grid used by /docs/components and /docs/hooks. Cards carry
 * the generated RSC metadata so the catalog stays in sync with the registry
 * instead of maintaining a second list of claims.
 */
export function CatalogGrid({ items, animateTransitions = false, className }: CatalogGridProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-lg sm:grid-cols-2 xl:grid-cols-3", className)}>
      {items.map((item) => {
        if (animateTransitions) {
          return (
            <ViewTransition key={item.slug}>
              <GuideCard
                href={item.href}
                title={item.title}
                description={item.description}
                eyebrow={
                  item.rsc === undefined ? undefined : item.rsc ? "RSC-safe" : "Client island"
                }
              />
            </ViewTransition>
          );
        }

        return (
          <GuideCard
            key={item.slug}
            href={item.href}
            title={item.title}
            description={item.description}
            eyebrow={item.rsc === undefined ? undefined : item.rsc ? "RSC-safe" : "Client island"}
          />
        );
      })}
    </div>
  );
}

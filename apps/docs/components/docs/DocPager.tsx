import { Card, CardContent } from "@punctul/core/card";
import { Text } from "@punctul/core/typography";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getPagerNeighbors, type PagerEntry } from "@/content/nav-index";
import { Eyebrow } from "./Eyebrow";

export interface DocPagerProps {
  items: readonly PagerEntry[];
  currentHref: string;
  ariaLabel?: string | undefined;
}

/**
 * Previous/next navigation card pair shared by guides, component docs, and
 * hook docs. Tags navigation links with React/Next.js directional transition
 * types so adjacent article navigation slides naturally when supported.
 */
export function DocPager({
  items,
  currentHref,
  ariaLabel = "Documentation pagination",
}: DocPagerProps) {
  const { previous, next } = getPagerNeighbors(items, currentHref);
  if (!previous && !next) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-3xl grid grid-cols-1 gap-md border-t border-border pt-xl sm:grid-cols-2"
    >
      {previous ? (
        <Link
          href={previous.href}
          transitionTypes={["nav-back"]}
          className="group shin-docs-card-link"
        >
          <Card variant="interactive" density="compact" className="h-full">
            <CardContent className="flex items-center gap-md">
              <ArrowLeft size={16} aria-hidden="true" className="shrink-0 text-foreground-muted" />
              <div className="min-w-0">
                <Eyebrow>{previous.group ? `Previous · ${previous.group}` : "Previous"}</Eyebrow>
                <Text variant="semibold" truncate>
                  {previous.label}
                </Text>
              </div>
            </CardContent>
          </Card>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}

      {next ? (
        <Link
          href={next.href}
          transitionTypes={["nav-forward"]}
          className="group shin-docs-card-link"
        >
          <Card variant="interactive" density="compact" className="h-full">
            <CardContent className="flex items-center justify-end gap-md text-right">
              <div className="min-w-0">
                <Eyebrow>{next.group ? `Next · ${next.group}` : "Next"}</Eyebrow>
                <Text variant="semibold" truncate>
                  {next.label}
                </Text>
              </div>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-foreground-muted" />
            </CardContent>
          </Card>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
    </nav>
  );
}

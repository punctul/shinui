import { Card, CardContent } from "@punctul/core/card";
import { Separator } from "@punctul/core/separator";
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
    <nav aria-label={ariaLabel} className="mt-3xl">
      <Separator />
      <div className="grid grid-cols-1 gap-md pt-xl sm:grid-cols-2">
        {previous ? (
          <Link
            href={previous.href}
            transitionTypes={["nav-back"]}
            className="group shin-docs-card-link"
          >
            <Card density="compact" className="h-full" interactive>
              <CardContent className="flex items-center gap-md">
                <Text as="span" color="muted" className="inline-flex shrink-0">
                  <ArrowLeft size={16} aria-hidden="true" />
                </Text>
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
            <Card density="compact" className="h-full" interactive>
              <CardContent className="flex items-center justify-end gap-md text-right">
                <div className="min-w-0">
                  <Eyebrow>{next.group ? `Next · ${next.group}` : "Next"}</Eyebrow>
                  <Text variant="semibold" truncate>
                    {next.label}
                  </Text>
                </div>
                <Text as="span" color="muted" className="inline-flex shrink-0">
                  <ArrowRight size={16} aria-hidden="true" />
                </Text>
              </CardContent>
            </Card>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
      </div>
    </nav>
  );
}

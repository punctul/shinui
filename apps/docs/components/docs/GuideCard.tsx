import { Badge } from "@punctul/core/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@punctul/core/card";
import { IconTile } from "@punctul/core/icon-tile";
import { cn } from "@punctul/shared/style";
import Link from "next/link";
import type { ReactNode } from "react";

export interface GuideCardProps {
  href: string;
  title: string;
  description: ReactNode;
  eyebrow?: string | undefined;
  icon?: ReactNode;
  meta?: ReactNode;
  className?: string | undefined;
}

/**
 * Server-rendered navigation card shared by the landing page, docs home,
 * catalogs, and guide cross-links. The whole card is one link, so it must not
 * contain nested interactive elements.
 */
export function GuideCard({
  href,
  title,
  description,
  eyebrow,
  icon,
  meta,
  className,
}: GuideCardProps) {
  return (
    <Link href={href} className={cn("group shin-docs-card-link", className)}>
      <Card variant="interactive" className="h-full" density="compact">
        <CardHeader className="gap-sm">
          <div className="flex items-start justify-between gap-md">
            {eyebrow ? (
              <Badge variant="soft" density="compact">
                {eyebrow}
              </Badge>
            ) : (
              <span />
            )}
            {icon && (
              <IconTile color="muted" data-interactive="true" aria-hidden="true">
                {icon}
              </IconTile>
            )}
          </div>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{description}</CardDescription>
        </CardContent>
        {meta && <CardFooter className="flex-wrap gap-xs">{meta}</CardFooter>}
      </Card>
    </Link>
  );
}

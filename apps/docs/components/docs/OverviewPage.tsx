import { Badge } from "@punctul/core/badge";
import { Heading, Text } from "@punctul/core/typography";
import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";
import { DocBreadcrumb } from "./DocBreadcrumb";

interface OverviewPageProps {
  /** Small label shown above the title. Omit for the marketing hero. */
  eyebrow?: string | undefined;
  title: ReactNode;
  description: ReactNode;
  /** Current page name in the Home / Overview / … breadcrumb. */
  breadcrumb?: string | undefined;
  /** Intermediate breadcrumb label; defaults to "Overview". */
  breadcrumbSection?: string | undefined;
  /** Link target for the intermediate breadcrumb crumb. */
  breadcrumbHref?: string | undefined;
  align?: "start" | "center" | undefined;
  badges?: ReactNode;
  actions?: ReactNode;
  headerClassName?: string | undefined;
  className?: string | undefined;
  children?: ReactNode;
}

/**
 * Shared header shell for the docs app's Overview pages.
 * Server-safe: interactive children opt in to a client boundary themselves.
 */
export function OverviewPage({
  eyebrow,
  title,
  description,
  breadcrumb,
  breadcrumbSection = "Overview",
  breadcrumbHref,
  align = "start",
  badges,
  actions,
  headerClassName,
  className,
  children,
}: OverviewPageProps) {
  const centered = align === "center";

  return (
    <article aria-labelledby="overview-title" className={className}>
      <header
        id="overview"
        className={cn(
          "scroll-mt-20 mb-2xl space-y-sm",
          centered ? "items-center text-center" : "items-start",
          headerClassName,
        )}
      >
        {breadcrumb && (
          <DocBreadcrumb
            section={breadcrumbSection}
            sectionHref={breadcrumbHref}
            current={breadcrumb}
          />
        )}

        {eyebrow && (
          <Badge variant="soft" density="compact" className="w-fit">
            {eyebrow}
          </Badge>
        )}

        <Heading
          id="overview-title"
          level={1}
          size={centered ? "display" : "h1"}
          gradient
          className={cn(centered && "max-w-hero")}
        >
          {title}
        </Heading>

        <Text variant="lead" pretty className={centered ? "" : "max-w-copy"}>
          {description}
        </Text>

        {badges && (
          <div
            className={cn("mt-sm flex flex-wrap items-center gap-sm", centered && "justify-center")}
          >
            {badges}
          </div>
        )}

        {actions && (
          <div
            className={cn("mt-lg flex flex-wrap items-center gap-sm", centered && "justify-center")}
          >
            {actions}
          </div>
        )}
      </header>

      {children}
    </article>
  );
}

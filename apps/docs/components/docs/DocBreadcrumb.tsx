import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@punctul/core/breadcrumb";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Home } from "lucide-react";
import type { ReactNode } from "react";

interface DocBreadcrumbProps {
  /** Intermediate section label, e.g. "Components", "Hooks" or "Overview". */
  section: string;
  /** Optional href for the intermediate section landing page. */
  sectionHref?: string | undefined;
  /** Current page label. */
  current: ReactNode;
}

export function DocBreadcrumb({ section, sectionHref, current }: DocBreadcrumbProps) {
  return (
    <Breadcrumb className="mb-sm">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/" className="inline-flex items-center gap-2xs">
            <Home size={ICONS.sm} />
            <span>Home</span>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          {sectionHref ? (
            <BreadcrumbLink href={sectionHref}>{section}</BreadcrumbLink>
          ) : (
            <span>{section}</span>
          )}
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

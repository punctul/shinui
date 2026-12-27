import { Heading, Text } from "@punctul/core/typography";
import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";

interface DocSectionProps {
  id: string;
  title: string;
  description?: ReactNode;
  align?: "start" | "center" | undefined;
  hidden?: boolean | undefined;
  className?: string | undefined;
  children?: ReactNode;
}

/**
 * Consistent section wrapper for docs articles and overview pages.
 * The heading carries a real anchor whose `scroll-mt` matches the sticky navbar.
 */
export function DocSection({
  id,
  title,
  description,
  align = "start",
  hidden,
  className,
  children,
}: DocSectionProps) {
  const centered = align === "center";

  return (
    <section hidden={hidden || undefined} className={cn("mt-3xl", className)}>
      <div className={cn("mb-lg", centered && "text-center")}>
        <Heading
          id={id}
          level={2}
          size="h2"
          anchor
          className={cn("scroll-mt-20", centered && "text-center")}
        >
          {title}
        </Heading>
        {description && (
          <Text
            variant="muted"
            className={cn("mt-2xs", centered ? "mx-auto max-w-lead" : "shin-docs-measure")}
          >
            {description}
          </Text>
        )}
      </div>
      {children}
    </section>
  );
}

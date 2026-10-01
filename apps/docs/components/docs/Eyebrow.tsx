import { Text } from "@punctul/core/typography";
import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";

export interface EyebrowProps {
  className?: string | undefined;
  children: ReactNode;
}

/** Uppercase caption label used above headings and inside preview chrome. */
export function Eyebrow({ className, children }: EyebrowProps) {
  return (
    <Text as="p" variant="caption" className={cn("shin-docs-eyebrow", className)}>
      {children}
    </Text>
  );
}

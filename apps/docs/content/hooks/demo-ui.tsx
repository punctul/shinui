import { Card, CardContent } from "@punctul/core/card";
import { Text } from "@punctul/core/typography";
import type { ReactNode } from "react";

/** Muted, centered caption below a hook demo. */
export function DemoCaption({ children }: { children: ReactNode }) {
  return (
    <Text as="p" variant="caption" color="muted" className="text-center">
      {children}
    </Text>
  );
}

/** Panel listing live hook demo state. */
export function DemoPanel({ children }: { children: ReactNode }) {
  return (
    <Card density="compact">
      <CardContent className="flex flex-col gap-sm text-shin-sm">{children}</CardContent>
    </Card>
  );
}

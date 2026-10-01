import { TableCell } from "@punctul/core/table";
import type { ReactNode } from "react";

export interface TableCellTextProps {
  className?: string | undefined;
  children: ReactNode;
}

/**
 * Component-first table cell treatments. These replace the repeated
 * `text-foreground-muted`, `font-semibold`, and `font-mono text-shin-sm`
 * utility recipes on <TableCell> without changing table semantics.
 */
export function MutedCell({ className, children }: TableCellTextProps) {
  return (
    <TableCell className={className} tone="muted">
      {children}
    </TableCell>
  );
}

export function StrongCell({ className, children }: TableCellTextProps) {
  return (
    <TableCell className={className}>
      <strong>{children}</strong>
    </TableCell>
  );
}

export function CodeCell({ className, children }: TableCellTextProps) {
  return (
    <TableCell className={className}>
      <code>{children}</code>
    </TableCell>
  );
}
